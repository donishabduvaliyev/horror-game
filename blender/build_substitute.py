"""Build THE SUBSTITUTE rigged character (~2.08m uncanny sculpted human silhouette)."""
from __future__ import annotations

import math
import os
import bpy
from mathutils import Vector

from common import (
    reset_scene,
    ensure_collection,
    make_pbr_material,
    create_box,
    create_tapered_cylinder,
    create_uv_sphere,
    join_objects,
    set_origin_bottom_center,
    select_only,
    validate_and_export_glb,
)


def build_substitute(out_dir: str) -> dict:
    """Construct The Substitute with organic sculpted proportions, Armature rig, and IdleStillness action."""
    reset_scene()
    col = ensure_collection("the_substitute")

    mat_cardigan = make_pbr_material("SubCardigan", (0.10, 0.10, 0.11, 1.0), roughness=0.84)
    mat_shirt = make_pbr_material("SubShirt", (0.63, 0.61, 0.56, 1.0), roughness=0.74)
    mat_tie = make_pbr_material("SubTie", (0.04, 0.04, 0.05, 1.0), roughness=0.68)
    mat_trousers = make_pbr_material("SubTrousers", (0.055, 0.055, 0.065, 1.0), roughness=0.78)
    mat_skin = make_pbr_material("SubSkinUnresolved", (0.41, 0.36, 0.33, 1.0), roughness=0.72)
    mat_hair = make_pbr_material("SubHair", (0.06, 0.055, 0.055, 1.0), roughness=0.86)
    mat_shoes = make_pbr_material("SubShoes", (0.035, 0.035, 0.04, 1.0), roughness=0.36)
    mat_button = make_pbr_material("SubButton", (0.03, 0.03, 0.03, 1.0), roughness=0.35)

    parts = [
        # Tapered leather shoes & tailored trousers (slight elongated stride length)
        create_uv_sphere("shoe_l", 0.055, (0.95, 2.3, 0.65), (-0.105, 0.05, 0.036), mat_shoes, u_segments=14, v_segments=8, col=col),
        create_uv_sphere("shoe_r", 0.055, (0.95, 2.3, 0.65), (0.105, 0.05, 0.036), mat_shoes, u_segments=14, v_segments=8, col=col),
        create_tapered_cylinder("calf_l", 0.052, 0.068, 0.48, (-0.105, 0.0, 0.30), mat_trousers, segments=14, col=col),
        create_tapered_cylinder("calf_r", 0.052, 0.068, 0.48, (0.105, 0.0, 0.30), mat_trousers, segments=14, col=col),
        create_tapered_cylinder("thigh_l", 0.068, 0.088, 0.50, (-0.105, 0.0, 0.78), mat_trousers, segments=14, col=col),
        create_tapered_cylinder("thigh_r", 0.068, 0.088, 0.50, (0.105, 0.0, 0.78), mat_trousers, segments=14, col=col),

        # Pelvis & elongated torso + shirt collar + thin tie
        create_uv_sphere("pelvis", 0.16, (1.10, 0.62, 0.65), (0.0, 0.0, 1.06), mat_trousers, u_segments=16, v_segments=10, col=col),
        create_tapered_cylinder("torso", 0.145, 0.175, 0.62, (0.0, 0.0, 1.41), mat_shirt, segments=16, col=col),
        create_box("tie", (0.042, 0.015, 0.38), (0.0, 0.145, 1.46), mat_tie, bevel=0.004, col=col),

        # Structured 1980s charcoal cardigan coat + sloped shoulders + buttons
        create_box("coat_back", (0.38, 0.14, 0.68), (0.0, -0.055, 1.38), mat_cardigan, bevel=0.018, col=col),
        create_box("coat_l", (0.145, 0.19, 0.68), (-0.125, 0.015, 1.38), mat_cardigan, bevel=0.015, col=col),
        create_box("coat_r", (0.145, 0.19, 0.68), (0.125, 0.015, 1.38), mat_cardigan, bevel=0.015, col=col),
        create_uv_sphere("shoulder_l", 0.075, (1.1, 0.9, 0.85), (-0.21, 0.0, 1.69), mat_cardigan, u_segments=12, v_segments=8, col=col),
        create_uv_sphere("shoulder_r", 0.075, (1.1, 0.9, 0.85), (0.21, 0.0, 1.69), mat_cardigan, u_segments=12, v_segments=8, col=col),

        # Elongated neck & smooth unresolvable ovoid head (no sharp eyes; subtle brow/jaw silhouette)
        create_tapered_cylinder("neck", 0.058, 0.048, 0.14, (0.0, 0.0, 1.78), mat_skin, segments=14, col=col),
        create_uv_sphere("head_ovoid", 0.102, (0.86, 1.02, 1.24), (0.0, 0.015, 1.95), mat_skin, u_segments=18, v_segments=12, col=col),
        create_uv_sphere("hair_crown", 0.106, (0.90, 1.06, 0.88), (0.0, -0.004, 2.00), mat_hair, u_segments=16, v_segments=10, col=col),

        # Slightly-too-long tapered arms & motionless slender hands hanging near thighs
        create_tapered_cylinder("uarm_l", 0.052, 0.044, 0.38, (-0.245, 0.0, 1.50), mat_cardigan, segments=12, col=col),
        create_tapered_cylinder("uarm_r", 0.052, 0.044, 0.38, (0.245, 0.0, 1.50), mat_cardigan, segments=12, col=col),
        create_tapered_cylinder("farm_l", 0.044, 0.036, 0.38, (-0.25, 0.02, 1.15), mat_cardigan, segments=12, rotation_euler=(0.08, 0, 0), col=col),
        create_tapered_cylinder("farm_r", 0.044, 0.036, 0.38, (0.25, 0.02, 1.15), mat_cardigan, segments=12, rotation_euler=(0.08, 0, 0), col=col),
        create_uv_sphere("hand_l", 0.036, (0.55, 1.0, 1.95), (-0.252, 0.038, 0.90), mat_skin, u_segments=12, v_segments=8, col=col),
        create_uv_sphere("hand_r", 0.036, (0.55, 1.0, 1.95), (0.252, 0.038, 0.90), mat_skin, u_segments=12, v_segments=8, col=col),
    ]

    for bz in (1.52, 1.40, 1.28):
        parts.append(create_box(f"btn_{bz}", (0.016, 0.012, 0.016), (-0.055, 0.115, bz), mat_button, bevel=0.002, col=col))

    mesh_obj = join_objects("TheSubstituteMesh", parts, col=col)
    set_origin_bottom_center(mesh_obj)

    arm_data = bpy.data.armatures.new("SubstituteRig")
    arm_obj = bpy.data.objects.new("SubstituteArmature", arm_data)
    col.objects.link(arm_obj)

    select_only([arm_obj])
    bpy.ops.object.mode_set(mode="EDIT")
    eb = arm_data.edit_bones

    root = eb.new("Root")
    root.head = Vector((0.0, 0.0, 0.0))
    root.tail = Vector((0.0, 0.0, 0.25))

    spine = eb.new("Spine")
    spine.head = Vector((0.0, 0.0, 1.05))
    spine.tail = Vector((0.0, 0.0, 1.72))
    spine.parent = root

    head = eb.new("Head")
    head.head = Vector((0.0, 0.0, 1.75))
    head.tail = Vector((0.0, 0.0, 2.06))
    head.parent = spine

    bpy.ops.object.mode_set(mode="OBJECT")

    vg_root = mesh_obj.vertex_groups.new(name="Root")
    vg_spine = mesh_obj.vertex_groups.new(name="Spine")
    vg_head = mesh_obj.vertex_groups.new(name="Head")
    for v in mesh_obj.data.vertices:
        z = v.co.z
        if z >= 1.75:
            vg_head.add([v.index], 1.0, "REPLACE")
        elif z >= 1.05:
            vg_spine.add([v.index], 1.0, "REPLACE")
        else:
            vg_root.add([v.index], 1.0, "REPLACE")

    mod = mesh_obj.modifiers.new(name="Armature", type="ARMATURE")
    mod.object = arm_obj
    mesh_obj.parent = arm_obj

    action = bpy.data.actions.new(name="IdleStillness")
    arm_obj.animation_data_create()
    arm_obj.animation_data.action = action
    bpy.context.scene.frame_start = 1
    bpy.context.scene.frame_end = 120

    pose_head = arm_obj.pose.bones["Head"]
    pose_head.rotation_mode = "XYZ"
    pose_head.rotation_euler = (0.0, 0.0, 0.0)
    pose_head.keyframe_insert(data_path="rotation_euler", frame=1)
    pose_head.rotation_euler = (math.radians(1.6), 0.0, math.radians(1.2))
    pose_head.keyframe_insert(data_path="rotation_euler", frame=60)
    pose_head.rotation_euler = (0.0, 0.0, 0.0)
    pose_head.keyframe_insert(data_path="rotation_euler", frame=120)

    out_path = os.path.join(out_dir, "the_substitute.glb")
    res = validate_and_export_glb(out_path, [arm_obj, mesh_obj], max_tris=9500, has_animations=True)
    return {"the_substitute": res}
