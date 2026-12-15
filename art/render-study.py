"""Original still life meshes for FolioDepth's component demonstration."""
import bpy,math,random,sys
from mathutils import Vector
from pathlib import Path
from math import sin,cos,pi
out=Path(sys.argv[-1]).resolve();out.mkdir(exist_ok=True,parents=True)
def linear(hex):
    b=[int(hex[i:i+2],16)/255 for i in (0,2,4)]
    return tuple(v/12.92 if v<.04045 else ((v+.055)/1.055)**2.4 for v in b)
def material(name,c,metal=0,rough=.55,bump=0,scale=7):
    ma=bpy.data.materials.new(name);ma.use_nodes=True
    nd=ma.node_tree.nodes;lk=ma.node_tree.links;p=nd.get('Principled BSDF');rgb=linear(c)
    p.inputs['Base Color'].default_value=(*rgb,1);p.inputs['Metallic'].default_value=metal;p.inputs['Roughness'].default_value=rough
    if bump:
        noise=nd.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=scale;noise.inputs['Detail'].default_value=4
        tex=nd.new('ShaderNodeTexCoord');lk.new(tex.outputs['Generated'],noise.inputs['Vector'])
        ramp=nd.new('ShaderNodeValToRGB');ramp.color_ramp.elements[0].color=tuple(q*.5 for q in rgb)+(1,);ramp.color_ramp.elements[1].color=tuple(min(1,q*1.42+.009) for q in rgb)+(1,)
        lk.new(noise.outputs['Fac'],ramp.inputs['Fac']);lk.new(ramp.outputs[0],p.inputs['Base Color'])
        grain=nd.new('ShaderNodeBump');grain.inputs['Strength'].default_value=bump;grain.inputs['Distance'].default_value=.075;lk.new(noise.outputs['Fac'],grain.inputs['Height']);lk.new(grain.outputs[0],p.inputs['Normal'])
    return ma
def setmat(obj,ma):obj.data.materials.append(ma);return obj
def bevel(o,size=.025,n=4):
    m=o.modifiers.new('Soft edges','BEVEL');m.width=size;m.segments=n
    o.modifiers.new('Normals','WEIGHTED_NORMAL')
def box(p,dim,mat,round=.025,angle=0):
    bpy.ops.mesh.primitive_cube_add(size=1,location=p);o=bpy.context.object;o.dimensions=dim
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    if round:bevel(o,round)
    o.rotation_euler.z=angle;return setmat(o,mat)
def sph(p,dim,mat,angle=0):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=24,ring_count=12,location=p);o=bpy.context.object;o.scale=dim;o.rotation_euler.z=angle
    for f in o.data.polygons:f.use_smooth=True
    return setmat(o,mat)
def rings(p,major,minor,mat,scale=(1,1,1),rotation=(0,0,0)):
    bpy.ops.mesh.primitive_torus_add(location=p,rotation=rotation,major_radius=major,minor_radius=minor,major_segments=48,minor_segments=10)
    o=bpy.context.object;o.scale=scale;return setmat(o,mat)
def cord(points,rad,mat):
    cu=bpy.data.curves.new('Cord','CURVE');cu.dimensions='3D';cu.bevel_depth=rad;cu.resolution_u=3;cu.bevel_resolution=2
    sp=cu.splines.new('POLY');sp.points.add(len(points)-1)
    for v,p in zip(sp.points,points):v.co=(*p,1)
    obj=bpy.data.objects.new('Cord',cu);bpy.context.collection.objects.link(obj);return setmat(obj,mat)
def lathe(points,mat):
    n=72;verts=[(r*cos(t*2*pi/n),r*sin(t*2*pi/n),z) for r,z in points for t in range(n)]
    faces=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(len(points)-1) for i in range(n)]
    m=bpy.data.meshes.new('Vessel mesh');m.from_pydata(verts,[],faces);m.update()
    o=bpy.data.objects.new('Wheel-thrown vessel',m);bpy.context.collection.objects.link(o)
    for f in m.polygons:f.use_smooth=True
    return setmat(o,mat)
def fern(x,y,z,ma,stem,length=1.65,angle=-.15):
    v=Vector((sin(angle),cos(angle),0));n=Vector((v.y,-v.x,0))
    o=Vector((x,y,z))
    cord([tuple(o+v*(length*i/36)+n*(sin(i/36*pi)*.085)) for i in range(37)],.009,stem)
    for i in range(11):
        t=.095+i*.073;root=o+v*(length*t)+n*(sin(t*pi)*.085)
        for j in [-1,1]:
            leafdir=(v*.66+n*j).normalized()
            size=(sin(pi*t)**.71)*(.32+(.025 if j>0 else 0))
            mid=root+leafdir*(size*.56)
            sph(tuple(mid),(size*.61,size*.21,.013),ma,math.atan2(leafdir.y,leafdir.x))
def light(name,loc,strength,size,color,target=(0,0,0)):
    d=bpy.data.lights.new(name,'AREA');o=bpy.data.objects.new(name,d);bpy.context.collection.objects.link(o);o.location=loc;d.energy=strength;d.shape='DISK';d.size=size;d.color=color;o.rotation_euler=(Vector(target)-o.location).to_track_quat('-Z','Y').to_euler()
def common(which):
    bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene
    sc.render.engine='CYCLES';sc.cycles.samples=48;sc.cycles.use_denoising=False
    sc.render.threads_mode='FIXED';sc.render.threads=8
    sc.render.resolution_x=540;sc.render.resolution_y=720;sc.render.resolution_percentage=100
    sc.render.image_settings.file_format='JPEG';sc.render.image_settings.quality=89
    sc.world=bpy.data.worlds.new('Bounced room');sc.world.use_nodes=True;sc.world.node_tree.nodes['Background'].inputs[0].default_value=(.18,.225,.2,1);sc.world.node_tree.nodes['Background'].inputs[1].default_value=.19
    sc.view_settings.view_transform='AgX'
    floor=material('Fine grain surface',{'notebook':'554839','vessel':'37554e','tools':'333e4d','binding':'634236'}[which],rough=.59,bump=.20,scale=6)
    box((0,0,-.09),(14,14,.16),floor,.0)
    light('Window',(-3.8,2.6,6.4),810,3.7,(1,.79,.58),(.1,0,.25))
    light('Cool bounce',(3.7,-1,4.2),185,4,(.58,.76,1),(-.2,.1,0))
    light('Far rim',(.9,4.3,3.1),110,2.8,(1,.72,.46),(.25,0,.25))
    bpy.ops.object.camera_add(location=(3.1,-4.2,6.4));c=bpy.context.object;c.rotation_euler=(Vector((0,-.10,.10))-c.location).to_track_quat('-Z','Y').to_euler();c.data.type='ORTHO';c.data.ortho_scale=4.68
    sc.camera=c;return sc
def notebook():
    leaf=material('Pressed forest fern','527041',rough=.83,bump=.19,scale=10);stem=material('Spine','7f754a');book=material('Dyed olive cloth','263c2d',rough=.66,bump=.25,scale=19);paper=material('Cotton leaf','dfc599',rough=.73,bump=.125,scale=17);s=material('Gilded spine','ad8650',metal=.7,rough=.34);shade=material('Ink ruled lines','a98b62')
    for side in (-1,1):
        box((side*.61,.26,.07),(1.29,2.39,.12),book,.05)
        for z in (.118,.126,.139,.148):box((side*.615,.26,z),(1.20,2.27,.025),paper,.022)
        for j in range(16):line=[(side*.61-.48,-.66+j*.118,.165),(side*.61+.48,-.66+j*.118,.165)];cord(line,.0015,shade)
    cord([(0,-.90,.175),(0,1.38,.175)],.014,book)
    fern(-.37,-.55,.18,leaf,stem,1.63,-.2)
    fern(.44,-.33,.18,leaf,stem,1.27,.34)
    for y in (-.69,-.55):box((1.47,y,.075),(1.47,.044,.04),s,.014,1.01)
    ribbon=material('Red thread','8b3e3a',rough=.65)
    cord([(0,-.6,.178),(.0,-.94,.155),(.16,-1.22,.11),(.62,-1.57,.026),(.91,-1.52,.022)],.016,ribbon)
def vessel():
    ceramic=material('Smoky hand thrown teal','284b45',rough=.26,bump=.15,scale=15)
    water=material('Still pale green water','436b63',rough=.095,metal=.19)
    petal=material('Cream camellia','e9d1ac',rough=.44,bump=.1,scale=13);rose=material('Coral edge','ba645e',rough=.51);gold=material('Pollen','bf8452')
    for i in range(9):
        for j in range(9):
            box(((i-4)*.64,(j-4)*.64,-.02),(.626,.626,.045),ceramic,.013)
    pts=[(.02,.033),(.47,.034),(.73,.09),(.95,.21),(1.21,.46),(1.35,.73),(1.36,.84),(1.32,.865),(1.29,.81),(1.22,.62),(1.09,.42),(.88,.25),(.45,.14),(.02,.139)]
    lathe(pts,ceramic)
    bpy.ops.mesh.primitive_cylinder_add(vertices=90,radius=1.19,depth=.014,location=(0,0,.581));setmat(bpy.context.object,water)
    for tier in range(3):
        n=10-tier*2
        for j in range(n):
            a=j*2*pi/n+tier*.23;R=.34-tier*.087
            pet=sph((.14+cos(a)*R,-.16+sin(a)*R,.623+tier*.059),(.267-tier*.044,.111-tier*.008,.04),rose if tier==0 and j%4==0 else petal,a)
            pet.rotation_euler.y=.18*cos(a)
    for j in range(13):
        a=j*2*pi/13;sph((.14+.11*cos(a),-.16+.11*sin(a),.80),(.034,.025,.029),gold,a)
    fern(-1.71,-.92,.033,ceramic,ceramic,1.46,.15)
def tools():
    brass=material('Oxidized brass','b69258',metal=.83,rough=.34,bump=.065,scale=11);steel=material('Satin blade steel','b3b3a1',metal=.82,rough=.26);silk=material('Crimson silk thread','a84e45',rough=.49,bump=.13,scale=24);wood=material('Warm spool end','9a633e',rough=.55,bump=.17,scale=9);linen=material('Indigo work cloth','37445c',rough=.79,bump=.27,scale=20)
    box((0,-1.08,.028),(3.99,1.32,.066),linen,.04,.15)
    for k in range(16):cord([(-1.93+j*.083,-.55+k*.065+sin(j*.27)*.03,.066+sin(j*.24)*.008) for j in range(47)],.0022,linen)
    A=(-.56,-.22);rad=.34
    for sx in (-1,1):
        rings((A[0]+sx*.32,A[1]-.31,.125),rad,.071,brass,(1,1.24,.72),rotation=(0,0,.2*sx))
        blade=box((A[0]+sx*.29,A[1]+.51,.124 if sx>0 else .107),(.142,1.55,.065),steel,.028,angle=sx*.36)
    sph((A[0],A[1]+.11,.154),(.092,.092,.044),brass)
    X,Y=1.03,.54
    for z in (.103,.54):
        bpy.ops.mesh.primitive_cylinder_add(vertices=64,radius=.37,depth=.096,location=(X,Y,z));o=bpy.context.object;bevel(o,.035);setmat(o,wood)
    for j in range(50):
        z=.16+j*.007;r=.290+sin(j*.81)*.005
        rings((X,Y,z),r,.010,silk)
    cord([(X+.34*cos(i*.09),Y+.34*sin(i*.09)-i*.01,.10+.05*sin(i*.1)) for i in range(145)],.013,silk)
    rings((X,Y,.596),.141,.018,brass)
def binding():
    green=material('Dyed dark linen','314633',rough=.76,bump=.27,scale=18);cream=material('Linen envelope','e0c198',rough=.75,bump=.17,scale=15);shadow=material('Paper fold','c7a986',rough=.67);wine=material('Wax seal','943e33',rough=.41,bump=.11,scale=9);gold=material('Book tacks','ac8750',metal=.59,rough=.34)
    for j,z in enumerate((.083,.276)):
        pos=(-.30-j*.07,.23+j*.06)
        box((*pos,z),(2.27,2.44,.16),green,.07,-.14-j*.07)
        box((pos[0],pos[1],z+.08),(2.14,2.35,.081),cream,.046,-.14-j*.07)
    box((.29,.22,.422),(1.68,1.09,.040),cream,.025,.19)
    P=[(-.54,.49,.449),(.23,-.09,.449),(1.107,.76,.449)]
    cord(P,.009,shadow);cord([(-.41,-.41,.45),(.27,.10,.45),(1.04,-.12,.45)],.007,shadow)
    sph((.24,.115,.471),(.155,.15,.035),wine)
    rings((.24,.115,.493),.107,.010,wine)
    cord([(.172,.09,.498),(.24,.19,.499),(.295,.11,.498),(.22,.142,.499)],.012,wine)
    fern(-1.49,-1.3,.060,green,green,1.93,.38)
    fern(.85,1.04,.077,green,gold,1.02,1.43)
    for x in (-1.51,-1.46,-1.41):sph((x,-.54,.26),(.024,.026,.016),gold)
for name,func in [('notebook',notebook),('vessel',vessel),('tools',tools),('binding',binding)]:
    scene=common(name);func()
    scene.render.filepath=str(out/(name+'.jpg'));bpy.ops.render.render(write_still=True)
