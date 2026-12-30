import fs from 'node:fs';
import zlib from 'node:zlib';

const files = [
  'assets/sprites/characters/adventurer/source/1798334710551.png',
  'assets/sprites/characters/adventurer/source/1798334714929.png',
  'assets/sprites/characters/adventurer/source/1798334718085.png',
  'assets/sprites/characters/adventurer/source/1798334722265.png',
  'assets/sprites/characters/city_guards/city_guard_base_idle.png',
  'assets/sprites/characters/saelen/animations/saelen_directional_movement_atlas.png',
  'assets/sprites/companions/cleric_nun_sheet.png',
  'assets/sprites/characters/advanced_class_npcs/rurik_vhal/1798510012419.png',
  'assets/sprites/characters/advanced_class_npcs/dame_ysoria_kest/1798510019932.png',
  'assets/sprites/characters/advanced_class_npcs/nym_ardel/1798510027428.png',
  'assets/sprites/characters/advanced_class_npcs/taren_voss/1798510035139.png',
  'assets/sprites/characters/advanced_class_npcs/brother_othmar_vale/1798510042537.png',
  'assets/sprites/characters/advanced_class_npcs/maelis_dorn/1798510049414.png',
  'assets/sprites/world/terrain/terrain_atlas_dark_forest_stone_sand_snow.png',
  'assets/sprites/world/vegetation/vegetation_atlas_trees_bushes_flora.png',
  'assets/sprites/world/structures/structures_atlas_houses_ruins_bridges_fortifications.png',
  'assets/sprites/world/props/props_atlas_barrels_crates_rocks_camp_gear.png',
  'assets/sprites/world/props/props_atlas_traps_targets_and_forest_debris.png',
  'assets/sprites/world/water/water_atlas_rivers_lakes_waterfalls_shoreline.png',
  'assets/sprites/world/environment/environment_atlas_fog_weather_lighting_biomes.png',
  'assets/sprites/world/environment/scenery_atlas_camps_shrines_landscapes.png',
  'public/assets/humanoids/adult_base/male/sheet_locomotion_combat_male_base_8x6.png',
  'public/assets/humanoids/adult_base/male/sheet_idle_rest_male_base_8x6.png',
  'public/assets/humanoids/adult_base/male/portraits_male_base_3x2.png',
  'public/assets/humanoids/adult_base/female/sheet_locomotion_combat_female_base_8x6.png',
  'public/assets/humanoids/adult_base/female/sheet_idle_rest_female_base_8x6.png',
  'public/assets/humanoids/adult_base/female/portraits_female_base_3x2.png'
];

const humanoidBaseLayouts = new Map([
  ['public/assets/humanoids/adult_base/male/sheet_locomotion_combat_male_base_8x6.png', { columns: 8, rows: 6, width: 1344, height: 756 }],
  ['public/assets/humanoids/adult_base/male/sheet_idle_rest_male_base_8x6.png', { columns: 8, rows: 6, width: 1344, height: 756 }],
  ['public/assets/humanoids/adult_base/male/portraits_male_base_3x2.png', { columns: 3, rows: 2, width: 1248, height: 832 }],
  ['public/assets/humanoids/adult_base/female/sheet_locomotion_combat_female_base_8x6.png', { columns: 8, rows: 6, width: 1344, height: 756 }],
  ['public/assets/humanoids/adult_base/female/sheet_idle_rest_female_base_8x6.png', { columns: 8, rows: 6, width: 1344, height: 756 }],
  ['public/assets/humanoids/adult_base/female/portraits_female_base_3x2.png', { columns: 3, rows: 2, width: 1248, height: 832 }]
]);

const adventurerRoot = 'assets/sprites/characters/adventurer';
const adventurerManifest = JSON.parse(fs.readFileSync(adventurerRoot + '/adventurer_manifest.json', 'utf8'));
const directionalGroups = new Set(['north','northeast_east','south_southeast','west_northwest']);
for (const sequence of adventurerManifest.sequences) {
  const suffix = sequence.sequence.slice(sequence.appearance.length + 1);
  const family = directionalGroups.has(suffix) ? 'directional' : (suffix === 'idle' || suffix === 'stretch_rest' ? 'idle' : 'actions');
  files.push(adventurerRoot + '/' + sequence.appearance + '/' + family + '/' + sequence.file);
}
for (const portrait of adventurerManifest.portraits) files.push(adventurerRoot + '/' + portrait.file);

function paeth(a, b, c) {
  const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
  return pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
}
function inspect(file) {
  const png = fs.readFileSync(file);
  const signature = Buffer.from([137,80,78,71,13,10,26,10]);
  if (!png.subarray(0,8).equals(signature)) throw new Error('PNG inválido: ' + file);
  let width=0,height=0,bitDepth=0,colorType=0,interlace=0;
  const idat=[];
  for(let p=8;p<png.length;){
    const length=png.readUInt32BE(p),type=png.toString('ascii',p+4,p+8),data=png.subarray(p+8,p+8+length);
    if(type==='IHDR'){width=data.readUInt32BE(0);height=data.readUInt32BE(4);bitDepth=data[8];colorType=data[9];interlace=data[12]}
    if(type==='IDAT')idat.push(data);
    p+=12+length;
    if(type==='IEND')break;
  }
  if(bitDepth!==8 || colorType!==6 || interlace!==0) {
    return {file,width,height,bitDepth,colorType,alphaVerified:false,status:'unsupported_png_layout'};
  }
  const raw=zlib.inflateSync(Buffer.concat(idat)),stride=width*4;
  let prev=Buffer.alloc(stride),pos=0,transparent=0,partial=0,opaque=0;
  let minX=width,minY=height,maxX=-1,maxY=-1;
  for(let y=0;y<height;y++){
    const filter=raw[pos++],row=Buffer.allocUnsafe(stride);
    for(let i=0;i<stride;i++){
      const x=raw[pos++],a=i>=4?row[i-4]:0,b=prev[i],c=i>=4?prev[i-4]:0;
      const pred=filter===0?0:filter===1?a:filter===2?b:filter===3?Math.floor((a+b)/2):filter===4?paeth(a,b,c):null;
      if(pred===null)throw new Error('PNG filter desconhecido em '+file);
      row[i]=(x+pred)&255;
    }
    for(let x=0;x<width;x++){
      const alpha=row[x*4+3];
      if(alpha===0)transparent++;
      else {if(alpha<255)partial++;else opaque++;if(x<minX)minX=x;if(x>maxX)maxX=x;if(y<minY)minY=y;if(y>maxY)maxY=y}
    }
    prev=row;
  }
  const total=width*height,ratio=transparent/total;
  return {file,width,height,bitDepth,colorType,alphaVerified:true,transparentPixels:transparent,partialAlphaPixels:partial,opaquePixels:opaque,transparentRatio:Number(ratio.toFixed(5)),visibleBounds:maxX<0?null:[minX,minY,maxX+1,maxY+1],status:transparent>0?'pixel_transparency_present':'alpha_channel_fully_opaque'};
}
let blocked=0;
for(const file of files){
  if(!fs.existsSync(file))throw new Error('Fonte PNG obrigatória ausente: '+file);
  const result=inspect(file);
  if(result.status==='alpha_channel_fully_opaque')blocked++;
  console.log(JSON.stringify(result));
  const expected = humanoidBaseLayouts.get(file);
  if (expected) {
    if (!result.alphaVerified || result.bitDepth !== 8 || result.colorType !== 6 || result.interlaced !== 0) {
      throw new Error('Folha humanoide deve ser PNG RGBA8 não interlaçado: ' + file);
    }
    if (result.width !== expected.width || result.height !== expected.height) {
      throw new Error('Dimensões divergentes na folha humanoide: ' + file +
        ' (esperado ' + expected.width + '×' + expected.height + ', recebido ' + result.width + '×' + result.height + ').');
    }
    if (result.width % expected.columns !== 0 || result.height % expected.rows !== 0) {
      throw new Error('Dimensões não divisíveis pela grade declarada: ' + file);
    }
    if (result.transparentPixels === 0) {
      throw new Error('Folha humanoide sem pixels transparentes reais: ' + file);
    }
    console.log(JSON.stringify({
      audit: 'humanoid_base_layout', file,
      grid: expected.columns + '×' + expected.rows,
      cellWidth: expected.width / expected.columns,
      cellHeight: expected.height / expected.rows,
      rgba8: true,
      transparentPixels: result.transparentPixels,
      status: 'structural_checks_passed'
    }));
  }
}
console.log('PNG alpha audit complete; opaque source sheets requiring manual review: '+blocked+'/'+files.length);
