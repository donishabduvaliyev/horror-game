"""Milestone 1 Blender Pipeline: Build shared low-poly rigged Student & Teacher GLBs (5k-8k tris) + 1994 CRT Archive Terminal GLB."""
import math
import random
from pathlib import Path

import bpy
import bmesh
from mathutils import Vector

PROJECT_DIR = Path(__file__).resolve().parent
MODELS_DIR = PROJECT_DIR.parent / "public" / "assets" / "models"
RENDER_DIR = PROJECT_DIR / "renders" / "milestone1_npcs"


def clear_scene() -> None:
    bpy.ops.wm.read_factory_settings(use_empty=True)


def make_packed_atlas(name: str = "NpcMicroAtlas", size: int = 1024) -> bpy.types.Image:
    """Create a 1024x1024 subtle woven fabric & skin micro-grain JPEG atlas packed inside the GLB."""
    img = bpy.data.images.new(name, width=size, height=size, alpha=False)
    rng = random.Random(1994)
    buf = [0.0] * (size * size * 4)
    for y in range(size):
        wy = (y % 4) / 4.0
        row_off = y * size * 4
        for x in range(size):
            wx = (x % 4) / 4.0
            weave = 0.94 + 0.06 * math.sin(wx * math.pi * 2) * math.cos(wy * math.pi * 2)
            noise = (rng.random() - 0.5) * 0.045 if (x % 2 == 0 and y % 2 == 0) else 0.0
            val = max(0.75, min(1.0, weave + noise))
            idx = row_off + x * 4
            buf[idx] = val
            buf[idx + 1] = val
            buf[idx + 2] = val
            buf[idx + 3] = 1.0
    img.pixels.foreach_set(buf)
    tmp_jpg = RENDER_DIR / f"{name}.jpg"
    img.filepath_raw = str(tmp_jpg)
    img.file_format = "JPEG"
    img.save()
    packed = bpy.data.images.load(str(tmp_jpg))
    packed.name = name
    packed.pack()
    try:
        tmp_jpg.unlink()
    except OSError:
        pass
    return packed


def make_mat(
    name: str,
    rgba: tuple[float, float, float, float],
    roughness: float = 0.78,
    metallic: float = 0.0,
    atlas: bpy.types.Image | None = None,
    emission: tuple[float, float, float] | None = None,
    emission_strength: float = 0.0,
) -> bpy.types.Material:
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    if bsdf:
        bsdf.inputs["Roughness"].default_value = roughness
        bsdf.inputs["Metallic"].default_value = metallic
        if atlas is not None:
            tex_node = nt.nodes.new("ShaderNodeTexImage")
            tex_node.image = atlas
            mix = nt.nodes.new("ShaderNodeMix")
            mix.data_type = "RGBA"
            mix.blend_type = "MULTIPLY"
            mix.inputs["Factor"].default_value = 1.0
            mix.inputs[6].default_value = rgba
            nt.links.new(tex_node.outputs["Color"], mix.inputs[7])
            nt.links.new(mix.outputs[2], bsdf.inputs["Base Color"])
        else:
            bsdf.inputs["Base Color"].default_value = rgba
        if emission is not None and "Emission Color" in bsdf.inputs:
            bsdf.inputs["Emission Color"].default_value = (*emission, 1.0)
            bsdf.inputs["Emission Strength"].default_value = emission_strength
    return mat


def add_cylinder_limb(
    bm: bmesh.types.BMesh,
    p0: Vector,
    p1: Vector,
    r0: float,
    r1: float,
    segs: int = 10,
    rings: int = 3,
    mat_idx: int = 0,
    elliptic_x: float = 1.0,
    cap_ends: bool = True,
) -> None:
    vec = p1 - p0
    length = vec.length
    if length < 1e-5:
        return
    z_axis = vec.normalized()
    ref = Vector((0.0, 1.0, 0.0)) if abs(z_axis.y) < 0.9 else Vector((1.0, 0.0, 0.0))
    x_axis = ref.cross(z_axis).normalized()
    y_axis = z_axis.cross(x_axis).normalized()

    ring_verts = []
    for ri in range(rings + 1):
        t = ri / rings
        c = p0.lerp(p1, t)
        r = r0 * (1.0 - t) + r1 * t
        loop = []
        for si in range(segs):
            ang = (si / segs) * math.pi * 2.0
            pt = c + x_axis * (math.cos(ang) * r * elliptic_x) + y_axis * (math.sin(ang) * r)
            loop.append(bm.verts.new(pt))
        ring_verts.append(loop)

    for ri in range(rings):
        a = ring_verts[ri]
        b = ring_verts[ri + 1]
        for si in range(segs):
            ns = (si + 1) % segs
            f = bm.faces.new((a[si], a[ns], b[ns], b[si]))
            f.material_index = mat_idx

    if cap_ends:
        c0 = bm.verts.new(p0)
        c1 = bm.verts.new(p1)
        for si in range(segs):
            ns = (si + 1) % segs
            f0 = bm.faces.new((ring_verts[0][ns], ring_verts[0][si], c0))
            f0.material_index = mat_idx
            f1 = bm.faces.new((ring_verts[-1][si], ring_verts[-1][ns], c1))
            f1.material_index = mat_idx


def add_rounded_box(
    bm: bmesh.types.BMesh,
    center: Vector,
    size: Vector,
    mat_idx: int,
    subdiv: int = 1,
    taper_top: float = 1.0,
) -> None:
    ret = bmesh.ops.create_cube(bm, size=1.0)
    verts = ret["verts"]
    for v in verts:
        s_x = size.x * (taper_top if v.co.z > 0 else 1.0)
        s_y = size.y * (taper_top if v.co.z > 0 else 1.0)
        v.co.x = v.co.x * s_x + center.x
        v.co.y = v.co.y * s_y + center.y
        v.co.z = v.co.z * size.z + center.z
    edges = list({e for v in verts for e in v.link_edges})
    for f in {f for v in verts for f in v.link_faces}:
        f.material_index = mat_idx
    if subdiv > 0:
        bmesh.ops.subdivide_edges(bm, edges=edges, cuts=subdiv, use_grid_fill=True)


def add_uv_sphere(
    bm: bmesh.types.BMesh,
    center: Vector,
    radii: Vector,
    mat_idx: int,
    u_segs: int = 14,
    v_rings: int = 10,
) -> None:
    ret = bmesh.ops.create_uvsphere(bm, u_segments=u_segs, v_segments=v_rings, radius=1.0)
    verts = ret["verts"]
    for v in verts:
        v.co.x = v.co.x * radii.x + center.x
        v.co.y = v.co.y * radii.y + center.y
        v.co.z = v.co.z * radii.z + center.z
    for f in {f for v in verts for f in v.link_faces}:
        f.material_index = mat_idx


def build_humanoid_mesh_and_rig(
    name: str,
    height_scale: float,
    mats: list[bpy.types.Material],
    is_teacher: bool = False,
) -> tuple[bpy.types.Object, bpy.types.Object]:
    """Build stylized low-poly rigged humanoid (~5k-7k tris) facing Blender -Y with Z=0 floor."""
    bm = bmesh.new()
    s = height_scale

    # Material indices: 0=Skin, 1=Hair/Eyes, 2=Blazer/Cardigan, 3=Shirt/Collar, 4=Trousers, 5=Shoes, 6=Glasses/Tie
    for side in (-1.0, 1.0):
        hip_x = side * 0.095 * s
        # Thigh + Shin + Knee joint overlap
        add_cylinder_limb(
            bm, Vector((hip_x, 0.0, 0.88 * s)), Vector((hip_x, -0.01 * s, 0.45 * s)),
            0.090 * s, 0.068 * s, segs=12, rings=3, mat_idx=4, elliptic_x=1.04,
        )
        add_cylinder_limb(
            bm, Vector((hip_x, -0.01 * s, 0.48 * s)), Vector((hip_x, 0.02 * s, 0.06 * s)),
            0.066 * s, 0.048 * s, segs=12, rings=3, mat_idx=4,
        )
        add_rounded_box(
            bm, Vector((hip_x, -0.03 * s, 0.038 * s)), Vector((0.095 * s, 0.21 * s, 0.076 * s)),
            mat_idx=5, subdiv=1, taper_top=0.88,
        )

    # Pelvis & Waist
    add_cylinder_limb(
        bm, Vector((0.0, 0.0, 0.83 * s)), Vector((0.0, 0.0, 1.04 * s)),
        0.150 * s, 0.142 * s, segs=14, rings=3, mat_idx=4, elliptic_x=1.22,
    )
    # Upper Torso (Blazer / Cardigan jacket)
    add_cylinder_limb(
        bm, Vector((0.0, 0.0, 1.00 * s)), Vector((0.0, 0.0, 1.42 * s)),
        0.148 * s, 0.178 * s, segs=14, rings=4, mat_idx=2, elliptic_x=1.26,
    )
    # Visible crisp front Shirt V-placket + Collar standing proud of jacket front (-Y)
    add_rounded_box(
        bm, Vector((0.0, -0.142 * s, 1.29 * s)), Vector((0.095 * s, 0.048 * s, 0.21 * s)),
        mat_idx=3, subdiv=1, taper_top=1.22,
    )
    add_cylinder_limb(
        bm, Vector((0.0, -0.01 * s, 1.40 * s)), Vector((0.0, -0.015 * s, 1.45 * s)),
        0.074 * s, 0.068 * s, segs=10, rings=1, mat_idx=3,
    )
    if not is_teacher:
        # School tie strip on chest front
        add_rounded_box(
            bm, Vector((0.0, -0.168 * s, 1.27 * s)), Vector((0.032 * s, 0.014 * s, 0.17 * s)),
            mat_idx=1, subdiv=0, taper_top=0.85,
        )

    # Neck & Head
    add_cylinder_limb(
        bm, Vector((0.0, 0.0, 1.42 * s)), Vector((0.0, -0.012 * s, 1.53 * s)),
        0.052 * s, 0.046 * s, segs=10, rings=2, mat_idx=0,
    )
    add_uv_sphere(
        bm, Vector((0.0, -0.018 * s, 1.62 * s)), Vector((0.094 * s, 0.105 * s, 0.122 * s)),
        mat_idx=0, u_segs=18, v_rings=12,
    )
    # Subtle ears, dark recessed eyes, and brow/nose bridge for unmistakable human head read
    for side in (-1.0, 1.0):
        add_uv_sphere(
            bm, Vector((side * 0.092 * s, -0.015 * s, 1.615 * s)), Vector((0.016 * s, 0.022 * s, 0.032 * s)),
            mat_idx=0, u_segs=8, v_rings=6,
        )
        add_uv_sphere(
            bm, Vector((side * 0.036 * s, -0.114 * s, 1.630 * s)), Vector((0.013 * s, 0.009 * s, 0.009 * s)),
            mat_idx=1, u_segs=8, v_rings=6,
        )
        add_rounded_box(
            bm, Vector((side * 0.036 * s, -0.117 * s, 1.648 * s)), Vector((0.032 * s, 0.010 * s, 0.008 * s)),
            mat_idx=1, subdiv=0,
        )
    add_rounded_box(
        bm, Vector((0.0, -0.123 * s, 1.612 * s)), Vector((0.018 * s, 0.018 * s, 0.036 * s)),
        mat_idx=0, subdiv=0,
    )

    # Full Hair Crown + Sideburns / Fringe
    add_uv_sphere(
        bm, Vector((0.0, 0.006 * s, 1.658 * s)), Vector((0.102 * s, 0.112 * s, 0.102 * s)),
        mat_idx=1, u_segs=16, v_rings=10,
    )
    add_rounded_box(
        bm, Vector((0.0, -0.055 * s, 1.710 * s)), Vector((0.175 * s, 0.11 * s, 0.055 * s)),
        mat_idx=1, subdiv=1, taper_top=0.82,
    )

    if is_teacher and len(mats) > 6:
        for side in (-1.0, 1.0):
            add_rounded_box(
                bm, Vector((side * 0.036 * s, -0.125 * s, 1.628 * s)), Vector((0.042 * s, 0.010 * s, 0.022 * s)),
                mat_idx=6, subdiv=0,
            )
        add_rounded_box(
            bm, Vector((0.0, -0.127 * s, 1.630 * s)), Vector((0.022 * s, 0.008 * s, 0.006 * s)),
            mat_idx=6, subdiv=0,
        )

    # Arms + Shoulder Caps + Forearms + Hands
    for side in (-1.0, 1.0):
        sh = Vector((side * 0.215 * s, 0.0, 1.37 * s))
        el = Vector((side * 0.32 * s, 0.02 * s, 1.14 * s))
        wr = Vector((side * 0.40 * s, -0.01 * s, 0.91 * s))
        hp = Vector((side * 0.43 * s, -0.02 * s, 0.80 * s))
        add_uv_sphere(bm, sh, Vector((0.060 * s, 0.058 * s, 0.060 * s)), mat_idx=2, u_segs=10, v_rings=8)
        add_cylinder_limb(bm, sh, el, 0.055 * s, 0.045 * s, segs=10, rings=3, mat_idx=2)
        add_cylinder_limb(bm, el, wr, 0.044 * s, 0.036 * s, segs=10, rings=3, mat_idx=2)
        add_uv_sphere(bm, (wr + hp) * 0.5, Vector((0.032 * s, 0.038 * s, 0.056 * s)), mat_idx=0, u_segs=10, v_rings=8)

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh_data = bpy.data.meshes.new(f"{name}_Mesh")
    bm.to_mesh(mesh_data)
    bm.free()

    uv_layer = mesh_data.uv_layers.new(name="UVMap")
    for poly in mesh_data.polygons:
        n = poly.normal
        ax, ay, az = abs(n.x), abs(n.y), abs(n.z)
        for li in poly.loop_indices:
            co = mesh_data.vertices[mesh_data.loops[li].vertex_index].co
            if ax >= ay and ax >= az:
                uv_layer.data[li].uv = (co.y * 0.8 + 0.5, co.z * 0.8)
            elif ay >= ax and ay >= az:
                uv_layer.data[li].uv = (co.x * 0.8 + 0.5, co.z * 0.8)
            else:
                uv_layer.data[li].uv = (co.x * 0.8 + 0.5, co.y * 0.8 + 0.5)

    for p in mesh_data.polygons:
        p.use_smooth = True

    mesh_data.validate(clean_customdata=False)

    mesh_obj = bpy.data.objects.new(name, mesh_data)
    bpy.context.scene.collection.objects.link(mesh_obj)
    for m in mats:
        mesh_data.materials.append(m)

    # Apply Subdivision Level 1 (keeping crisp 5k-7k triangle count!)
    sub = mesh_obj.modifiers.new("Subsurf", "SUBSURF")
    sub.levels = 1
    sub.render_levels = 1
    bpy.context.view_layer.objects.active = mesh_obj
    bpy.ops.object.modifier_apply(modifier=sub.name)

    # Clean validate & triangulate-friendly decimate if > 7400 tris
    cur_tris = sum(max(1, len(p.vertices) - 2) for p in mesh_obj.data.polygons)
    if cur_tris > 7400:
        dec = mesh_obj.modifiers.new("Budget", "DECIMATE")
        dec.ratio = 6600.0 / float(cur_tris)
        bpy.ops.object.modifier_apply(modifier=dec.name)
    mesh_obj.data.validate(clean_customdata=False)

    # Build 17-19 bone humanoid Armature
    arm_data = bpy.data.armatures.new(f"{name}Rig")
    arm_obj = bpy.data.objects.new(f"{name}Rig", arm_data)
    bpy.context.scene.collection.objects.link(arm_obj)
    bpy.context.view_layer.objects.active = arm_obj
    bpy.ops.object.mode_set(mode="EDIT")
    eb = arm_data.edit_bones

    def add_b(bname: str, head, tail, parent=None, connect=False):
        b = eb.new(bname)
        b.head = Vector(head) * s
        b.tail = Vector(tail) * s
        if parent:
            b.parent = parent
            b.use_connect = connect
        return b

    pelvis = add_b("Pelvis", (0, 0, 0.86), (0, 0, 0.99))
    spine = add_b("Spine", (0, 0, 0.99), (0, 0, 1.19), pelvis, True)
    chest = add_b("Chest", (0, 0, 1.19), (0, 0, 1.40), spine, True)
    neck = add_b("Neck", (0, 0, 1.40), (0, -0.01, 1.51), chest, True)
    add_b("Head", (0, -0.01, 1.51), (0, -0.015, 1.72), neck, True)

    for suffix, side in ((".L", 1.0), (".R", -1.0)):
        uarm = add_b(f"UpperArm{suffix}", (side * 0.215, 0, 1.37), (side * 0.32, 0.02, 1.14), chest)
        farm = add_b(f"Forearm{suffix}", (side * 0.32, 0.02, 1.14), (side * 0.40, -0.01, 0.91), uarm, True)
        add_b(f"Hand{suffix}", (side * 0.40, -0.01, 0.91), (side * 0.43, -0.02, 0.80), farm, True)

        thigh = add_b(f"Thigh{suffix}", (side * 0.095, 0, 0.86), (side * 0.095, -0.01, 0.46), pelvis)
        shin = add_b(f"Shin{suffix}", (side * 0.095, -0.01, 0.46), (side * 0.095, 0.02, 0.06), thigh, True)
        add_b(f"Foot{suffix}", (side * 0.095, 0.02, 0.06), (side * 0.095, -0.10, 0.02), shin, True)

    bpy.ops.object.mode_set(mode="OBJECT")

    bpy.ops.object.select_all(action="DESELECT")
    mesh_obj.select_set(True)
    arm_obj.select_set(True)
    bpy.context.view_layer.objects.active = arm_obj
    bpy.ops.object.parent_set(type="ARMATURE_AUTO")

    # Lock disconnected head features (eyes, brows, nose, glasses, hair) cleanly onto Head bone
    # and chest details (shirt front, tie) cleanly onto Chest bone so zero floating offsets occur.
    vgs = mesh_obj.vertex_groups
    head_vg = vgs.get("Head") or vgs.new(name="Head")
    chest_vg = vgs.get("Chest") or vgs.new(name="Chest")
    all_vgs = list(vgs)
    for v in mesh_obj.data.vertices:
        wz = v.co.z
        wy = v.co.y
        total_w = sum(g.weight for g in v.groups)
        # Facial cluster / hair above neck top OR zero-weighted head vertices -> 100% Head
        if wz >= 1.545 * s or (wz >= 1.48 * s and wy < -0.08 * s):
            for vg in all_vgs:
                if vg != head_vg:
                    vg.remove([v.index])
            head_vg.add([v.index], 1.0, "REPLACE")
        # Front shirt placket & tie vertices on upper chest -> 100% Chest
        elif (1.17 * s <= wz <= 1.43 * s and wy <= -0.145 * s) or total_w < 1e-4:
            target = head_vg if wz >= 1.48 * s else chest_vg
            for vg in all_vgs:
                if vg != target:
                    vg.remove([v.index])
            target.add([v.index], 1.0, "REPLACE")

    return arm_obj, mesh_obj


def reset_pose(arm_obj: bpy.types.Object) -> None:
    for pb in arm_obj.pose.bones:
        pb.rotation_mode = "XYZ"
        pb.rotation_euler = (0.0, 0.0, 0.0)
        pb.location = (0.0, 0.0, 0.0)
        pb.scale = (1.0, 1.0, 1.0)
    bpy.context.view_layer.update()


def aim_bone_world(arm_obj: bpy.types.Object, bone_name: str, target_world_dir: Vector) -> None:
    bpy.context.view_layer.update()
    pb = arm_obj.pose.bones.get(bone_name)
    if not pb:
        return
    bone_w = (arm_obj.matrix_world @ pb.matrix).to_3x3()
    cur_y = (bone_w @ Vector((0.0, 1.0, 0.0))).normalized()
    des_y = target_world_dir.normalized()
    delta_q = cur_y.rotation_difference(des_y)
    new_w = delta_q.to_matrix() @ bone_w
    if pb.parent:
        parent_w = (arm_obj.matrix_world @ pb.parent.matrix).to_3x3()
        rest_rel = pb.parent.bone.matrix_local.to_3x3().inverted() @ pb.bone.matrix_local.to_3x3()
        local_mat = (parent_w @ rest_rel).inverted() @ new_w
    else:
        local_mat = new_w
    pb.rotation_mode = "XYZ"
    pb.rotation_euler = local_mat.to_euler("XYZ")
    bpy.context.view_layer.update()


def set_pelvis_offset(arm_obj: bpy.types.Object, world_delta: Vector) -> None:
    pb = arm_obj.pose.bones["Pelvis"]
    rest_inv = (arm_obj.matrix_world.to_3x3() @ pb.bone.matrix_local.to_3x3()).inverted()
    pb.location = rest_inv @ world_delta


def key_all(arm_obj: bpy.types.Object, frame: int) -> None:
    bpy.context.view_layer.update()
    for pb in arm_obj.pose.bones:
        pb.keyframe_insert("rotation_euler", frame=frame)
        if pb.name == "Pelvis":
            pb.keyframe_insert("location", frame=frame)


def smooth_curves(act: bpy.types.Action) -> None:
    if hasattr(act, "layers"):
        for layer in act.layers:
            for strip in layer.strips:
                for bag in strip.channelbags:
                    for fc in bag.fcurves:
                        for kp in fc.keyframe_points:
                            kp.interpolation = "BEZIER"
                            kp.handle_left_type = "AUTO_CLAMPED"
                            kp.handle_right_type = "AUTO_CLAMPED"


def begin_action(arm: bpy.types.Object, name: str) -> bpy.types.Action:
    if not arm.animation_data:
        arm.animation_data_create()
    act = bpy.data.actions.new(name=name)
    arm.animation_data.action = act
    reset_pose(arm)
    return act


def push_nla(arm: bpy.types.Object, act: bpy.types.Action, name: str) -> None:
    tr = arm.animation_data.nla_tracks.new()
    tr.name = name
    st = tr.strips.new(name, 1, act)
    st.name = name
    tr.mute = False
    arm.animation_data.action = None


def apply_seated_base(arm: bpy.types.Object, height_scale: float) -> None:
    s = height_scale
    set_pelvis_offset(arm, Vector((0.0, 0.06 * s, -0.41 * s)))
    for suf, side in ((".L", 1.0), (".R", -1.0)):
        aim_bone_world(arm, f"Thigh{suf}", Vector((side * 0.04, -0.98, -0.14)))
        aim_bone_world(arm, f"Shin{suf}", Vector((side * 0.02, -0.05, -0.99)))
        aim_bone_world(arm, f"Foot{suf}", Vector((0.0, -0.98, -0.12)))


def build_student_clips(arm: bpy.types.Object, s: float) -> list[tuple[str, bpy.types.Action]]:
    clips: list[tuple[str, bpy.types.Action]] = []

    def make_write_clip(clip_name: str, left_handed: bool) -> bpy.types.Action:
        act = begin_action(arm, clip_name)
        write_suf = ".L" if left_handed else ".R"
        rest_suf = ".R" if left_handed else ".L"
        ws = +1.0 if left_handed else -1.0
        rs = -ws
        keyframes = [
            (1, -10.0, 0.0, -14.0, 0.00),
            (25, -12.5, ws * 6.0, -16.0, 0.04),
            (49, -11.0, ws * -4.0, -15.0, -0.04),
            (73, -13.0, ws * 5.0, -17.0, 0.03),
            (97, -10.0, 0.0, -14.0, 0.00),
        ]
        for f, sp, hy, hp, stroke_x in keyframes:
            reset_pose(arm)
            apply_seated_base(arm, s)
            arm.pose.bones["Spine"].rotation_euler = (math.radians(sp * 0.5), 0.0, 0.0)
            arm.pose.bones["Chest"].rotation_euler = (math.radians(sp * 0.5), math.radians(hy * 0.4), 0.0)
            arm.pose.bones["Neck"].rotation_euler = (math.radians(hp * 0.45), math.radians(hy * 0.5), 0.0)
            arm.pose.bones["Head"].rotation_euler = (math.radians(hp * 0.55), math.radians(hy), 0.0)

            aim_bone_world(arm, f"UpperArm{write_suf}", Vector((ws * 0.10, -0.58, -0.80)))
            aim_bone_world(arm, f"Forearm{write_suf}", Vector((-ws * 0.35 + stroke_x, -0.92, -0.10)))
            aim_bone_world(arm, f"Hand{write_suf}", Vector((-ws * 0.25 + stroke_x * 1.4, -0.90, -0.32)))

            aim_bone_world(arm, f"UpperArm{rest_suf}", Vector((rs * 0.18, -0.36, -0.91)))
            aim_bone_world(arm, f"Forearm{rest_suf}", Vector((-rs * 0.22, -0.94, -0.22)))
            aim_bone_world(arm, f"Hand{rest_suf}", Vector((-rs * 0.16, -0.96, -0.24)))
            key_all(arm, f)
        smooth_curves(act)
        return act

    clips.append(("SeatedWrite", make_write_clip("SeatedWrite", False)))
    clips.append(("SeatedWriteLeft", make_write_clip("SeatedWriteLeft", True)))

    act_look = begin_action(arm, "SeatedLookAtPlayer")
    for f, yw, hp, lean in [(1, 0, -4, -3), (24, 18, 4, -5), (48, -12, 6, -4), (61, 0, -4, -3)]:
        reset_pose(arm)
        apply_seated_base(arm, s)
        arm.pose.bones["Spine"].rotation_euler = (math.radians(lean), math.radians(yw * 0.3), 0.0)
        arm.pose.bones["Chest"].rotation_euler = (math.radians(lean), math.radians(yw * 0.4), 0.0)
        arm.pose.bones["Head"].rotation_euler = (math.radians(hp), math.radians(yw), 0.0)
        aim_bone_world(arm, "UpperArm.L", Vector((0.20, -0.38, -0.90)))
        aim_bone_world(arm, "Forearm.L", Vector((-0.24, -0.94, -0.20)))
        aim_bone_world(arm, "UpperArm.R", Vector((-0.20, -0.38, -0.90)))
        aim_bone_world(arm, "Forearm.R", Vector((0.24, -0.94, -0.20)))
        key_all(arm, f)
    smooth_curves(act_look)
    clips.append(("SeatedLookAtPlayer", act_look))

    act_mimic = begin_action(arm, "SeatedMimicStare")
    for f, tilt, yaw in [(1, -18, 8), (38, -28, 12), (44, 14, -10), (50, -26, 10), (85, -18, 8)]:
        reset_pose(arm)
        apply_seated_base(arm, s)
        arm.pose.bones["Spine"].rotation_euler = (math.radians(4), 0.0, math.radians(tilt * 0.15))
        arm.pose.bones["Chest"].rotation_euler = (math.radians(4), math.radians(yaw * 0.25), math.radians(tilt * 0.2))
        arm.pose.bones["Neck"].rotation_euler = (0.0, math.radians(yaw * 0.4), math.radians(tilt * 0.45))
        arm.pose.bones["Head"].rotation_euler = (math.radians(5), math.radians(yaw), math.radians(tilt))
        aim_bone_world(arm, "UpperArm.L", Vector((0.16, -0.18, -0.96)))
        aim_bone_world(arm, "Forearm.L", Vector((-0.12, -0.88, -0.42)))
        aim_bone_world(arm, "UpperArm.R", Vector((-0.16, -0.18, -0.96)))
        aim_bone_world(arm, "Forearm.R", Vector((0.12, -0.88, -0.42)))
        key_all(arm, f)
    smooth_curves(act_mimic)
    clips.append(("SeatedMimicStare", act_mimic))

    return clips


def build_teacher_clips(arm: bpy.types.Object) -> list[tuple[str, bpy.types.Action]]:
    clips: list[tuple[str, bpy.types.Action]] = []

    act_idle = begin_action(arm, "TeacherIdle")
    for f, sp, hy, arm_raise in [(1, -4, 4, -0.12), (35, -6, -8, 0.18), (70, -3, 10, 0.05), (106, -4, 4, -0.12)]:
        reset_pose(arm)
        arm.pose.bones["Spine"].rotation_euler = (math.radians(sp), math.radians(hy * 0.3), 0.0)
        arm.pose.bones["Chest"].rotation_euler = (math.radians(sp * 0.5), math.radians(hy * 0.4), 0.0)
        arm.pose.bones["Head"].rotation_euler = (math.radians(-6), math.radians(hy), 0.0)
        aim_bone_world(arm, "UpperArm.L", Vector((0.20, -0.42, -0.88)))
        aim_bone_world(arm, "Forearm.L", Vector((-0.42, -0.86, 0.24)))
        aim_bone_world(arm, "Hand.L", Vector((-0.38, -0.88, 0.18)))
        aim_bone_world(arm, "UpperArm.R", Vector((-0.24, -0.35, -0.90)))
        aim_bone_world(arm, "Forearm.R", Vector((0.10, -0.90, arm_raise)))
        aim_bone_world(arm, "Hand.R", Vector((0.08, -0.94, arm_raise + 0.06)))
        key_all(arm, f)
    smooth_curves(act_idle)
    clips.append(("TeacherIdle", act_idle))

    act_look = begin_action(arm, "TeacherLookAtPlayer")
    for f, hy, lean in [(1, 0, -2), (24, -14, -5), (48, 10, -3), (61, 0, -2)]:
        reset_pose(arm)
        arm.pose.bones["Chest"].rotation_euler = (math.radians(lean), math.radians(hy * 0.35), 0.0)
        arm.pose.bones["Head"].rotation_euler = (math.radians(4), math.radians(hy), 0.0)
        aim_bone_world(arm, "UpperArm.L", Vector((0.18, -0.30, -0.92)))
        aim_bone_world(arm, "Forearm.L", Vector((-0.32, -0.88, 0.12)))
        aim_bone_world(arm, "UpperArm.R", Vector((-0.22, -0.24, -0.94)))
        aim_bone_world(arm, "Forearm.R", Vector((-0.05, -0.52, -0.85)))
        key_all(arm, f)
    smooth_curves(act_look)
    clips.append(("TeacherLookAtPlayer", act_look))

    return clips


def build_archive_terminal() -> bpy.types.Object:
    clear_scene()
    beige = make_mat("CrtCase", (0.70, 0.66, 0.56, 1.0), roughness=0.62)
    dark_trim = make_mat("CrtTrim", (0.14, 0.15, 0.16, 1.0), roughness=0.45)
    screen_mat = make_mat(
        "CrtPhosphorScreen",
        (0.04, 0.14, 0.08, 1.0),
        roughness=0.18,
        emission=(0.14, 0.68, 0.34),
        emission_strength=1.45,
    )
    key_mat = make_mat("KeyboardKeys", (0.58, 0.55, 0.47, 1.0), roughness=0.68)

    bm = bmesh.new()
    add_rounded_box(bm, Vector((0.0, 0.04, 0.065)), Vector((0.46, 0.42, 0.13)), 0, subdiv=1)
    add_rounded_box(bm, Vector((0.09, -0.172, 0.075)), Vector((0.18, 0.015, 0.024)), 1, subdiv=0)
    add_rounded_box(bm, Vector((0.0, 0.03, 0.15)), Vector((0.28, 0.24, 0.04)), 0, subdiv=1, taper_top=0.88)
    add_rounded_box(bm, Vector((0.0, 0.02, 0.36)), Vector((0.42, 0.36, 0.38)), 0, subdiv=1, taper_top=0.95)
    add_rounded_box(bm, Vector((0.0, 0.24, 0.36)), Vector((0.28, 0.18, 0.24)), 0, subdiv=1, taper_top=0.82)
    add_rounded_box(bm, Vector((0.0, -0.162, 0.37)), Vector((0.35, 0.02, 0.28)), 1, subdiv=0)
    add_rounded_box(bm, Vector((0.0, -0.171, 0.37)), Vector((0.31, 0.008, 0.24)), 2, subdiv=1)
    add_rounded_box(bm, Vector((0.0, -0.28, 0.022)), Vector((0.44, 0.17, 0.04)), 0, subdiv=1, taper_top=0.92)
    add_rounded_box(bm, Vector((0.0, -0.28, 0.045)), Vector((0.39, 0.125, 0.014)), 3, subdiv=0)

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("ArchiveTerminal_Mesh")
    bm.to_mesh(mesh)
    bm.free()
    for p in mesh.polygons:
        p.use_smooth = True
    mesh.validate(clean_customdata=False)

    obj = bpy.data.objects.new("ArchiveTerminal", mesh)
    bpy.context.scene.collection.objects.link(obj)
    for m in (beige, dark_trim, screen_mat, key_mat):
        mesh.materials.append(m)
    return obj


def setup_render_studio():
    scene = bpy.context.scene
    engines = ["BLENDER_EEVEE_NEXT", "BLENDER_EEVEE", "CYCLES"]
    avail = {e.identifier for e in bpy.types.RenderSettings.bl_rna.properties["engine"].enum_items}
    scene.render.engine = next((c for c in engines if c in avail), "CYCLES")
    scene.render.resolution_x = 900
    scene.render.resolution_y = 900
    scene.render.image_settings.file_format = "PNG"

    world = bpy.data.worlds.new("NpcStudioWorld")
    scene.world = world
    bg = world.node_tree.nodes.get("Background") if world.node_tree else None
    if bg:
        bg.inputs[0].default_value = (0.09, 0.10, 0.12, 1.0)
        bg.inputs[1].default_value = 0.85

    def add_light(name, loc, tgt, energy):
        ld = bpy.data.lights.new(name, "AREA")
        ld.energy = energy
        ld.size = 2.4
        lo = bpy.data.objects.new(name, ld)
        lo.location = Vector(loc)
        lo.rotation_euler = (Vector(tgt) - Vector(loc)).normalized().to_track_quat("-Z", "Y").to_euler()
        scene.collection.objects.link(lo)

    add_light("Key", (1.6, -2.8, 2.2), (0, 0, 0.9), 180.0)
    add_light("Fill", (-1.8, -2.4, 1.6), (0, 0, 0.9), 95.0)
    cam_d = bpy.data.cameras.new("Cam")
    cam = bpy.data.objects.new("Cam", cam_d)
    scene.collection.objects.link(cam)
    scene.camera = cam
    return cam


def shoot(cam, path: Path, loc: tuple[float, float, float], tgt: tuple[float, float, float]) -> None:
    cam.location = Vector(loc)
    cam.data.lens = 45.0
    cam.rotation_euler = (Vector(tgt) - Vector(loc)).normalized().to_track_quat("-Z", "Y").to_euler()
    bpy.context.scene.render.filepath = str(path)
    bpy.ops.render.render(write_still=True)


def verify_and_report_glb(glb_path: Path, expected_actions: list[str] | None = None) -> tuple[int, int, list[str]]:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    bpy.context.view_layer.update()
    arms = [o for o in bpy.context.scene.objects if o.type == "ARMATURE"]
    bone_shapes = {pb.custom_shape for a in arms for pb in a.pose.bones if pb.custom_shape}
    meshes = [o for o in bpy.context.scene.objects if o.type == "MESH" and o not in bone_shapes]
    tris = sum(max(1, len(p.vertices) - 2) for m in meshes for p in m.data.polygons)
    bones = len(arms[0].data.bones) if arms else 0
    actions = sorted(a.name for a in bpy.data.actions)
    if expected_actions:
        for req in expected_actions:
            if req not in actions:
                raise RuntimeError(f"{glb_path.name} missing action {req}: got {actions}")
    return tris, bones, actions


def main() -> None:
    MODELS_DIR.mkdir(parents=True, exist_ok=True)
    RENDER_DIR.mkdir(parents=True, exist_ok=True)

    # 1. Build Student GLB
    clear_scene()
    bpy.context.scene.render.fps = 30
    atlas_s = make_packed_atlas("StudentMicroAtlas", 1024)
    student_mats = [
        make_mat("Mat_Skin", (0.76, 0.62, 0.54, 1.0), 0.72, atlas=atlas_s),
        make_mat("Mat_Hair", (0.14, 0.11, 0.09, 1.0), 0.85, atlas=atlas_s),
        make_mat("Mat_Blazer", (0.15, 0.19, 0.25, 1.0), 0.82, atlas=atlas_s),
        make_mat("Mat_Shirt", (0.78, 0.77, 0.72, 1.0), 0.80, atlas=atlas_s),
        make_mat("Mat_Trousers", (0.16, 0.17, 0.19, 1.0), 0.84, atlas=atlas_s),
        make_mat("Mat_Shoes", (0.10, 0.09, 0.08, 1.0), 0.55),
    ]
    arm_s, mesh_s = build_humanoid_mesh_and_rig("StudentNPC", 0.90, student_mats, is_teacher=False)
    s_clips = build_student_clips(arm_s, 0.90)

    cam_s = setup_render_studio()
    arm_s.animation_data.action = s_clips[0][1]
    bpy.context.scene.frame_set(25)
    bpy.context.view_layer.update()
    shoot(cam_s, RENDER_DIR / "student_seated.png", (0.95, -1.65, 1.25), (0.0, 0.0, 0.82))
    arm_s.animation_data.action = None

    reset_pose(arm_s)
    for cname, cact in s_clips:
        push_nla(arm_s, cact, cname)

    bpy.ops.object.select_all(action="DESELECT")
    arm_s.select_set(True)
    mesh_s.select_set(True)
    bpy.context.view_layer.objects.active = arm_s
    stu_glb = MODELS_DIR / "npc_student.glb"
    bpy.ops.export_scene.gltf(
        filepath=str(stu_glb),
        export_format="GLB",
        use_selection=True,
        export_skins=True,
        export_all_influences=False,
        export_animations=True,
        export_animation_mode="NLA_TRACKS",
        export_nla_strips=True,
        export_bake_animation=True,
        export_draco_mesh_compression_enable=True,
        export_yup=True,
        export_materials="EXPORT",
    )

    # 2. Build Teacher GLB
    clear_scene()
    bpy.context.scene.render.fps = 30
    atlas_t = make_packed_atlas("TeacherMicroAtlas", 1024)
    teacher_mats = [
        make_mat("Mat_Skin", (0.74, 0.60, 0.52, 1.0), 0.72, atlas=atlas_t),
        make_mat("Mat_Hair", (0.34, 0.33, 0.32, 1.0), 0.86, atlas=atlas_t),
        make_mat("Mat_Cardigan", (0.24, 0.21, 0.17, 1.0), 0.86, atlas=atlas_t),
        make_mat("Mat_Shirt", (0.76, 0.74, 0.68, 1.0), 0.80, atlas=atlas_t),
        make_mat("Mat_Trousers", (0.15, 0.15, 0.14, 1.0), 0.84, atlas=atlas_t),
        make_mat("Mat_Shoes", (0.12, 0.10, 0.08, 1.0), 0.52),
        make_mat("Mat_Glasses", (0.14, 0.14, 0.15, 1.0), 0.25, metallic=0.8),
    ]
    arm_t, mesh_t = build_humanoid_mesh_and_rig("TeacherNPC", 1.03, teacher_mats, is_teacher=True)
    t_clips = build_teacher_clips(arm_t)

    cam_t = setup_render_studio()
    arm_t.animation_data.action = t_clips[0][1]
    bpy.context.scene.frame_set(35)
    bpy.context.view_layer.update()
    shoot(cam_t, RENDER_DIR / "teacher_idle.png", (0.85, -2.55, 1.35), (0.0, 0.0, 1.15))
    arm_t.animation_data.action = None

    reset_pose(arm_t)
    for cname, cact in t_clips:
        push_nla(arm_t, cact, cname)

    bpy.ops.object.select_all(action="DESELECT")
    arm_t.select_set(True)
    mesh_t.select_set(True)
    bpy.context.view_layer.objects.active = arm_t
    tch_glb = MODELS_DIR / "npc_teacher.glb"
    bpy.ops.export_scene.gltf(
        filepath=str(tch_glb),
        export_format="GLB",
        use_selection=True,
        export_skins=True,
        export_all_influences=False,
        export_animations=True,
        export_animation_mode="NLA_TRACKS",
        export_nla_strips=True,
        export_bake_animation=True,
        export_draco_mesh_compression_enable=True,
        export_yup=True,
        export_materials="EXPORT",
    )

    # 3. Build Archive Terminal CRT GLB
    crt = build_archive_terminal()
    cam_c = setup_render_studio()
    shoot(cam_c, RENDER_DIR / "archive_terminal.png", (0.58, -1.05, 0.56), (0.0, -0.05, 0.26))
    bpy.ops.object.select_all(action="DESELECT")
    crt.select_set(True)
    bpy.context.view_layer.objects.active = crt
    crt_glb = MODELS_DIR / "archive_terminal.glb"
    bpy.ops.export_scene.gltf(
        filepath=str(crt_glb),
        export_format="GLB",
        use_selection=True,
        export_yup=True,
        export_materials="EXPORT",
    )

    s_tris, s_bones, s_acts = verify_and_report_glb(
        stu_glb, ["SeatedWrite", "SeatedWriteLeft", "SeatedLookAtPlayer", "SeatedMimicStare"]
    )
    t_tris, t_bones, t_acts = verify_and_report_glb(
        tch_glb, ["TeacherIdle", "TeacherLookAtPlayer"]
    )
    c_tris, _, _ = verify_and_report_glb(crt_glb)

    print(
        f"NPC_BUILD_OK | student: tris={s_tris} bones={s_bones} bytes={stu_glb.stat().st_size} acts={s_acts} | "
        f"teacher: tris={t_tris} bones={t_bones} bytes={tch_glb.stat().st_size} acts={t_acts} | "
        f"crt: tris={c_tris} bytes={crt_glb.stat().st_size}"
    )


if __name__ == "__main__":
    main()
