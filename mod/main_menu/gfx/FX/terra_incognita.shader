Includes = {
	"cw/camera.fxh"
	"cw/random.fxh"
	"cw/utility.fxh"
	"standardfuncsgfx.fxh"
	"terra_incognita_visibility.fxh"
	"terrain.fxh"
	"pdxterrain2.fxh"
	"cw/terrain.fxh"
}

VertexStruct VS_OUTPUT_TERRA_INCOGNITA
{
	float4 	Position 		: PDX_POSITION;
	float3  	WorldSpacePos	: TEXCOORD0;
	float2 	UV0				: TEXCOORD1;
}

VertexStruct VS_INPUT_TERRA_INCOGNITA
{
    float2 Position					: POSITION;
	float2 UV0      				: TEXCOORD0;
};

VertexShader =
{
	MainCode VS_TerraIncognita
	{
		Input = "VS_INPUT_TERRA_INCOGNITA"
		Output = "VS_OUTPUT_TERRA_INCOGNITA"
		Code
		[[
			PDX_MAIN
			{
				VS_OUTPUT_TERRA_INCOGNITA Out;

				float4 pos = float4(Input.Position.x, 0.0f, Input.Position.y, 1.0f);
			#ifdef FLAT_MAP
				pos.y = lerp(pos.y, GetFlatMapHeight(), GetFlatMapLerp());
			#endif
				pos.y += TerraIncognitaHeight;

				Out.Position = FixProjectionAndMul(ViewProjectionMatrix, pos);
				Out.WorldSpacePos = pos.xyz;
				Out.UV0 = Input.UV0;
				return Out;
			}
		]]
		
		
	}
}

VertexShader =
{
	MainCode VS_TerraIncognitaTerrain
	{
		Input = "STerrain2VertexInput"
		Output = "VS_OUTPUT_TERRA_INCOGNITA"
		Code
		[[
			PDX_MAIN
			{
				VS_OUTPUT_TERRA_INCOGNITA TerraIncognitaOut;
				STerrain2Vertex Vertex = CalcTerrainVertex(Input);
				float3 WorPos = Vertex._WorldSpacePos;
				WorPos.y = max(WorPos.y, _WaterHeight);
				WorPos.y  = lerp(WorPos.y , GetFlatMapHeight(), GetFlatMapLerp());
				WorPos.y += TerraIncognitaHeight;
				
				TerraIncognitaOut.WorldSpacePos = Vertex._WorldSpacePos;
				float3 RealWorldPosition =  TerraIncognitaOut.WorldSpacePos;
				RealWorldPosition.y =  lerp(WorPos.y, RealWorldPosition.y, saturate((CameraPosition.y-50)/200.0));
				TerraIncognitaOut.Position = FixProjectionAndMul( ViewProjectionMatrix, float4( RealWorldPosition, 1.0 ) );
				TerraIncognitaOut.Position.z = FixProjectionAndMul( ViewProjectionMatrix, float4( WorPos, 1.0 ) ).z;

				TerraIncognitaOut.UV0 =  WorldSpaceToTerrain01(Vertex._WorldSpacePos.xz).xy;
				TerraIncognitaOut.UV0.y =1-TerraIncognitaOut.UV0.y; 
				return TerraIncognitaOut;
			}
		]]
	}
}

PixelShader =
{
	TextureSampler TerraIncognitaDetailTexture
	{
		Index = 1
		MagFilter = "Linear"
		MinFilter = "Linear"
		MipFilter = "Linear"

		file = "gfx/map/flatmap/flatmap_detail.dds"
		srgb = yes
	}
	
	TextureSampler TerraIncognitaWorldTexture
	{
		Index = 2
		MagFilter = "Linear"
		MinFilter = "Linear"
		MipFilter = "Linear"

		file = "gfx/map/flatmap/terra_incognita.dds"
		srgb = no
	}

	MainCode PS_TerraIncognita
	{
		Input = "VS_OUTPUT_TERRA_INCOGNITA"
		Output = "PDX_COLOR"
		Code
		[[
			PDX_MAIN
			{
				// Reclamation Day — Poseidon Energy clean "UNSURVEYED SECTOR" slate (removes vanilla galleon/sea serpent)
				float Mode = 0;
				#ifdef LOW_QUALITY_SHADERS
					float Visibility = GetVisibility(Input.WorldSpacePos.xz, Mode);
				#else
					float Visibility = GetBilinear(Input.WorldSpacePos.xz, Mode);
				#endif
				float Discoverable = saturate(Mode * 0.5f);

				// Flat drafting-table charcoal-slate (impassable #262C30, discoverable #31383C)
				float3 ImpassableSlate = float3( 0.020f, 0.026f, 0.030f );
				float3 DiscoverableSlate = float3( 0.036f, 0.044f, 0.050f );
				float3 BaseColor = lerp( ImpassableSlate, DiscoverableSlate, Discoverable );

				// Subtle anti-aliased 45-degree architectural "unsurveyed" hatch lines
				float HatchCoord = ( Input.WorldSpacePos.x + Input.WorldSpacePos.z ) / 32.0f;
				float DHatch = max( abs( ddx( HatchCoord ) ) + abs( ddy( HatchCoord ) ), 0.0004f );
				float DistHatch = abs( frac( HatchCoord - 0.5f ) - 0.5f ) / DHatch;
				float HatchLine = ( 1.0f - smoothstep( 0.55f, 1.45f, DistHatch ) ) * smoothstep( 0.42f, 0.08f, DHatch );
				BaseColor = lerp( BaseColor, float3( 0.068f, 0.080f, 0.088f ), HatchLine * lerp( 0.35f, 0.55f, Discoverable ) );

				// Continue Poseidon utility coordinate grid seamlessly across unsurveyed sectors
				float2 Grid = FoCalcGridTier( Input.WorldSpacePos.xz, 256.0f, 0.055f, 0.45f );
				float3 GridTint = float3( 0.095f, 0.112f, 0.122f );
				BaseColor = lerp( BaseColor, GridTint, max( Grid.x * 0.24f, Grid.y * 0.45f ) );

				float4 Output = float4( BaseColor, 1.0f );
				if( Mode > 1.0f )
				{
					Output.rgb *= 1.22f;
				}
				Output.a *= 1.0f - Visibility;
				Output.rgb *= Output.a;
				return Output;
			}
		]]
	}
}


BlendState BlendState
{
	BlendEnable = yes
	SourceBlend = "src_alpha"
	DestBlend = "inv_src_alpha"
}

RasterizerState RasterizerState
{
	#DepthBias = -10000
	FillMode = "solid"
	CullMode = "none"
	#FrontCCW = yes
	#FillMode = "wireframe"
}

DepthStencilState DepthStencilState
{
	DepthEnable = no
	DepthWriteEnable = no
}

DepthStencilState DepthStencilStateTerrain
{
	DepthEnable = yes
	DepthWriteEnable = no
}

Effect TerraIncognita
{
	VertexShader = VS_TerraIncognita
	PixelShader = PS_TerraIncognita
}

Effect TerrainTerraIncognita
{
	DepthStencilState = DepthStencilStateTerrain
	VertexShader = VS_TerraIncognitaTerrain
	PixelShader = PS_TerraIncognita
}
