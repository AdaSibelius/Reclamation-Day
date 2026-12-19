# Reclamation Day — Poseidon Energy Service / Utility Flatmap Procedural Layers (V1.1)
# Included by mod/main_menu/gfx/FX/terrain.fxh; reuses EU5's live 65K virtual heightmap
# and 16K coastline SDF with zero additional VRAM textures or sampler slot collisions.

PixelShader =
{
	Code
	[[
		// Smoothly sample EU5's native virtual clipmap heightmap (matches pdxterrain2.fxh LOD blend)
		float FoSampleSmoothHeight01( in float2 WorldSpacePosXZ )
		{
			#ifdef TERRAIN_DISABLED
				return 0.0f;
			#else
				float2 Pos = WorldSpacePosXZ;
				float OutsideBoundsX = floor( Pos.x * _InvTerrainSize.x );
				Pos.x -= OutsideBoundsX * _TerrainSize.x;
				Pos.y = clamp( Pos.y, 0.0f, _TerrainSize.y );

				float HeightLod = CalculateVirtualLayersDistanceMip( float3( Pos.x, 0.0f, Pos.y ) );
				int Lod0 = (int)HeightLod;
				float LerpFrac = smoothstep( 0.7f, 1.0f, HeightLod - (float)Lod0 );
				float H0 = SampleVirtualHeightmapWS( Pos, Lod0 ).r;
				if( LerpFrac > 0.0f )
				{
					float H1 = SampleVirtualHeightmapWS( Pos, Lod0 + 1 ).r;
					return lerp( H0, H1, LerpFrac );
				}
				return H0;
			#endif
		}

		// Crisp 1px screen-space topographic elevation contours calibrated to EU5's heightmap.png
		void FoApplyPoseidonTopoContours( inout float3 LandColor, in float2 WorldSpacePosXZ, in float LandMask )
		{
			if( LandMask <= 0.01f )
			{
				return;
			}
			float H01 = FoSampleSmoothHeight01( WorldSpacePosXZ );
			float AboveFloor = max( 0.0f, H01 - 0.150f );
			float Band = sqrt( AboveFloor ) * 34.0f;
			float DBand = abs( ddx( Band ) ) + abs( ddy( Band ) );

			// Minor intermediate contour (anti-aliased hairline, steep-slope damped to prevent blobbing)
			float DistMinor = abs( frac( Band - 0.5f ) - 0.5f ) / max( DBand, 0.0004f );
			float MinorLine = ( 1.0f - smoothstep( 0.55f, 1.45f, DistMinor ) ) * smoothstep( 0.80f, 0.15f, DBand );

			// Major index contour every 4th elevation band
			float MajorBand = Band * 0.25f;
			float DMajor = DBand * 0.25f;
			float DistMajor = abs( frac( MajorBand - 0.5f ) - 0.5f ) / max( DMajor, 0.0004f );
			float MajorLine = ( 1.0f - smoothstep( 0.65f, 1.65f, DistMajor ) ) * smoothstep( 0.92f, 0.18f, DMajor );

			float CoastFade = smoothstep( 0.151f, 0.158f, H01 );
			float3 MinorInk = float3( 0.115f, 0.102f, 0.082f ); // linear warm drafting sepia (~#5F594F)
			float3 MajorInk = float3( 0.068f, 0.059f, 0.047f ); // linear deep sepia-charcoal (~#4A453D)
			LandColor = lerp( LandColor, MinorInk, MinorLine * 0.36f * CoastFade * LandMask );
			LandColor = lerp( LandColor, MajorInk, MajorLine * 0.62f * CoastFade * LandMask );
		}

		// Concentric mid-century coastal bathymetry ripple lines driven by EU5's 16K coastline SDF
		void FoApplyPoseidonBathymetry( inout float3 SeaColor, in float CoastDist )
		{
			if( CoastDist <= 0.0f || CoastDist > 0.11f )
			{
				return;
			}
			float DDist = max( abs( ddx( CoastDist ) ) + abs( ddy( CoastDist ) ), 0.00025f );
			float RippleFreq = 58.0f;
			float Phase = CoastDist * RippleFreq;
			float DPhase = DDist * RippleFreq;
			float DistRipple = abs( frac( Phase - 0.5f ) - 0.5f ) / max( DPhase, 0.0005f );
			float RippleLine = ( 1.0f - smoothstep( 0.45f, 1.35f, DistRipple ) ) * smoothstep( 0.65f, 0.18f, DPhase );
			float BandFade = smoothstep( 0.003f, 0.010f, CoastDist ) * ( 1.0f - smoothstep( 0.018f, 0.095f, CoastDist ) );
			float3 DeepPrussian = float3( 0.008f, 0.025f, 0.055f ); // deep Prussian ink (~#142A3E)
			SeaColor = lerp( SeaColor, DeepPrussian, RippleLine * BandFade * 0.42f );
		}

		// Crisp 1px printed shoreline boundary rule at CoastDist == 0
		void FoApplyPoseidonShorelineRule( inout float3 FinalColor, in float CoastDist )
		{
			float DDist = max( abs( ddx( CoastDist ) ) + abs( ddy( CoastDist ) ), 0.00025f );
			float ShoreDistPx = abs( CoastDist ) / DDist;
			float ShoreLine = 1.0f - smoothstep( 0.55f, 1.45f, ShoreDistPx );
			float3 ShoreInk = float3( 0.045f, 0.052f, 0.058f ); // crisp dark drafting-ink coastline
			FinalColor = lerp( FinalColor, ShoreInk, ShoreLine * 0.52f );
		}

		// Matte architectural color-wash calibration so political fills sit cleanly on #C8C2B2 paper
		float3 FoCalibratePoliticalWash( in float3 RawOverlay )
		{
			float Luma = dot( RawOverlay, float3( 0.299f, 0.587f, 0.114f ) );
			float3 Desat = lerp( RawOverlay, Luma.xxx, 0.14f );
			return Desat * 0.58f;
		}

		// Helper computing an anti-aliased coordinate grid tier (returns x = line, y = '+' crosshair)
		float2 FoCalcGridTier( in float2 WorldSpacePosXZ, in float Spacing, in float TickArm, in float MaxD )
		{
			float2 GridCoord = WorldSpacePosXZ / Spacing;
			float2 DGrid = max( abs( ddx( GridCoord ) ) + abs( ddy( GridCoord ) ), float2( 0.0002f, 0.0002f ) );
			float2 DistToLine = abs( frac( GridCoord - 0.5f ) - 0.5f );
			float2 DistPx = DistToLine / DGrid;

			float LineX = ( 1.0f - smoothstep( 0.55f, 1.45f, DistPx.x ) ) * smoothstep( MaxD, MaxD * 0.20f, DGrid.x );
			float LineY = ( 1.0f - smoothstep( 0.55f, 1.45f, DistPx.y ) ) * smoothstep( MaxD, MaxD * 0.20f, DGrid.y );
			float CrossX = LineX * ( 1.0f - smoothstep( TickArm * 0.65f, TickArm, DistToLine.y ) );
			float CrossY = LineY * ( 1.0f - smoothstep( TickArm * 0.65f, TickArm, DistToLine.x ) );
			return float2( max( LineX, LineY ), max( CrossX, CrossY ) );
		}

		// Two-tier Poseidon Energy utility coordinate grid + '+' crosshair ticks (#857E71, zero moire)
		void FoApplyPoseidonUtilityGrid( inout float3 FinalColor, in float2 WorldSpacePosXZ, in float LandMask )
		{
			float2 Fine = FoCalcGridTier( WorldSpacePosXZ, 64.0f, 0.085f, 0.28f );
			float2 Main = FoCalcGridTier( WorldSpacePosXZ, 256.0f, 0.055f, 0.45f );

			float3 GridInk = float3( 0.175f, 0.156f, 0.128f ); // linear #756F65-#857E71 drafting gray-taupe
			float3 SeaGridInk = float3( 0.085f, 0.165f, 0.245f ); // muted slate-blue grid over Prussian ocean
			float3 Ink = lerp( SeaGridInk, GridInk, LandMask );

			float Strength = max( max( Fine.x * 0.15f, Fine.y * 0.30f ), max( Main.x * 0.22f, Main.y * 0.45f ) );
			FinalColor = lerp( FinalColor, Ink, Strength );
		}
	]]
}
