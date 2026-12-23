# Blender 5.2 headless. Run after node scripts/blender/aero.mjs. No external dependencies.
import bpy, bmesh, sys, json, math
from pathlib import Path
from mathutils import Vector
if not bpy.app.background: raise RuntimeError("Run as a separate background job")
root=Path(__file__).resolve().parents[2]/'qa'
rows=json.loads((root/'aero.json').read_text('utf-8-sig'))
if bpy.ops.wm.read_factory_settings(use_empty=True)!={'FINISHED'}: raise RuntimeError("Cannot initialise background scene")
sc=bpy.context.scene
sc.name='Балтым  •  Обвесы'
sc.world=bpy.data.worlds.new('Студия')
sc.world.color=(.235,.285,.34)
sc.view_settings.view_transform='Standard'
sc.unit_settings.system='METRIC'
sc.unit_settings.length_unit='METERS'
bpy.context.preferences.filepaths.save_version=0
bpy.context.preferences.filepaths.file_preview_type="NONE"
mats={}
def linear(a):
    s=a/255
    return s/12.92 if s<=.04045 else ((s+.055)/1.055)**2.4
def material(k,c):
    if k=='paint': c='f03217'
    if (k,c) in mats:return mats[k,c]
    rgb=tuple(linear(int(c[i:i+2],16)) for i in (0,2,4))
    shade={'paint':'Эмаль • Пламя','trim':'Отделка','metal':'Металл','glass':'Стекло','emissive':'Свет','decals':'Маркировка','brakes':'Стоп'}.get(k,k)
    m=bpy.data.materials.new(shade+'  #'+c.upper())
    b=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
    m.diffuse_color=(*rgb,1)
    m.roughness={'paint':.25,'metal':.195,'trim':.5}.get(k,.32)
    m.metallic={'paint':.135,'metal':.88}.get(k,0)
    b.inputs['Base Color'].default_value=m.diffuse_color
    b.inputs['Metallic'].default_value=m.metallic
    b.inputs['Roughness'].default_value=m.roughness
    if k=='paint':b.inputs['Coat Weight'].default_value=.45
    if k=='emissive':
        b.inputs['Emission Color'].default_value=m.diffuse_color
        b.inputs['Emission Strength'].default_value=.65
    mats[k,c]=m
    return m

def add_part(row,part,collection,offset):
    tag=part['name']
    label={30:'Перед',31:'Зад','Sill · L':'Порог левый','Sill · R':'Порог правый','Main':'Крепления'}.get(tag,str(tag))
    name='%s · %02d · %s'%(row['id'],row['kit'],label)
    me=bpy.data.meshes.new(name)
    ob=bpy.data.objects.new(name,me)
    collection.objects.link(ob)
    ob.location=offset
    ob['ВАЗ']=row['id']
    ob['Обвес']=row['title']
    ob['Узел']=str(tag)
    points=[];faces=[];slots=[];idx={}
    for layer,raw in part['layers'].items():
        start=len(points)
        points+=raw['p']
        for i,j,k,c in raw['t']:
            m=material(layer,c)
            if m not in idx:
                idx[m]=len(idx);me.materials.append(m)
            faces.append((start+i,start+j,start+k))
            slots.append(idx[m])
    me.from_pydata(points,[],faces)
    me.polygons.foreach_set('material_index',slots)
    me.update()
    bm=bmesh.new();bm.from_mesh(me)
    bmesh.ops.remove_doubles(bm,verts=bm.verts[:],dist=.000011)
    bmesh.ops.dissolve_degenerate(bm,edges=bm.edges[:],dist=.000001)
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:])
    bmesh.ops.join_triangles(bm,faces=bm.faces[:],angle_face_threshold=.001,angle_shape_threshold=math.radians(65),cmp_materials=True)
    for f in bm.faces: f.smooth=True
    for e in bm.edges: e.smooth=e.is_manifold and e.calc_face_angle(4)<math.radians(38)
    bm.normal_update()
    bm.to_mesh(me);bm.free()
    me.update()
    if me.validate(verbose=True):print('Validated',name)
    return ob

cols={}
allparts=[]
for row in rows:
    id=row['id'];title=row['title'];kit=row['kit']
    if id not in cols:
        col=bpy.data.collections.new('ВАЗ-'+id)
        sc.collection.children.link(col)
        col.color_tag=['COLOR_01','COLOR_04','COLOR_05'][row['model']]
        cols[id]=col
    kitcol=bpy.data.collections.new('%s · %02d · %s'%(id,kit,title))
    cols[id].children.link(kitcol)
    offset=Vector(((2-kit)*2.45,-row['model']*5.2,0))
    kitcol.instance_offset=offset
    kitcol.asset_mark()
    kitcol.asset_data.author='Балтым Дрифт'
    kitcol.asset_data.description='ВАЗ-%s · %s. Начало координат в точке установки на шасси, нос вдоль +Y.'%(id,title)
    for part in row['parts']:allparts.append(add_part(row,part,kitcol,offset))
txt=bpy.data.texts.new('00 · Как пользоваться')
txt.write('Балтым Дрифт  /  Библиотека обвесов\n\n'
'Слева направо — '+', '.join(a['title'] for a in rows[:3])+'. По рядам — ВАЗ-2105, 2106 и 2104.\n'
'У каждой модели своя коллекция. Комплекты помечены как ассеты для переноса в другую сцену.\n'
'Коллекции ставятся на общий ноль шасси. В Blender нос вдоль +Y, высота по Z, 1 единица = 1 метр.\n'
'Чтобы приложить отдельную деталь к шасси в начале координат, продублируйте её и сбросьте смещение Alt+G.\n'
'Геометрия повторяет игровые детали в стандартной ширине кузова. Открытые кромки рассчитаны на двусторонние материалы. Крепление к машине происходит на штатной высоте от льда.\n'
'Эмаль всех комплектов связана. Чтобы перекрасить один узел, создайте отдельную копию его материала.\n'
'Это библиотека деталей, без кузовов и игровых эффектов. Правки здесь не изменяют игру автоматически.')
bpy.context.view_layer.update()
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type!='VIEW_3D':continue
        s=area.spaces.active
        s.shading.type='SOLID';s.shading.color_type='MATERIAL';s.shading.light='STUDIO'
        s.shading.show_cavity=True
        s.shading.cavity_type='WORLD'
        s.shading.background_type='WORLD'
        s.shading.show_object_outline=False
        s.overlay.show_floor=False
        s.overlay.show_axis_x=False;s.overlay.show_axis_y=False
        s.overlay.show_cursor=False
        s.overlay.show_relationship_lines=False
        v=s.region_3d
        v.view_perspective='PERSP'
        v.view_location=(0,-.15,.22)
        v.view_rotation=Vector((.12,-1,-.53)).to_track_quat('-Z','Y')
        v.view_distance=10.6
sc.display.render_aa='FXAA'
bpy.context.view_layer.update()
out=root/'Baltym-Aero.blend'
if bpy.ops.wm.save_as_mainfile(filepath=str(out),compress=True)!={'FINISHED'}:raise RuntimeError('save')
print('BALT',len(allparts),'objects',len(mats),'materials',out.stat().st_size)
