"""Build all 13 refined institutional school & apartment props using sculpted Blender bpy geometry."""
from __future__ import annotations

import math
import os
import bpy

from common import (
    reset_scene,
    ensure_collection,
    make_pbr_material,
    create_box,
    create_cylinder,
    create_tapered_cylinder,
    create_hollow_cone,
    create_curved_panel,
    create_beveled_frame,
    join_objects,
    set_origin_bottom_center,
    set_origin_hinge_edge,
    validate_and_export_glb,
)


def _materials():
    return {
        "wood_oak": make_pbr_material("OakWood", (0.28, 0.19, 0.11, 1.0), roughness=0.58),
        "wood_ply": make_pbr_material("BirchPly", (0.44, 0.32, 0.19, 1.0), roughness=0.50),
        "wood_door": make_pbr_material("DoorOak", (0.23, 0.14, 0.08, 1.0), roughness=0.54),
        "steel_dark": make_pbr_material("DarkSteel", (0.12, 0.13, 0.14, 1.0), roughness=0.42, metallic=0.82),
        "steel_chrome": make_pbr_material("ChromeSteel", (0.62, 0.64, 0.66, 1.0), roughness=0.28, metallic=0.90),
        "locker_grey": make_pbr_material("LockerSteel", (0.25, 0.28, 0.29, 1.0), roughness=0.45, metallic=0.65),
        "aluminum": make_pbr_material("BezelAluminum", (0.58, 0.60, 0.62, 1.0), roughness=0.35, metallic=0.85),
        "brass": make_pbr_material("AgedBrass", (0.64, 0.50, 0.22, 1.0), roughness=0.32, metallic=0.88),
        "slate": make_pbr_material("ChalkSlate", (0.06, 0.10, 0.08, 1.0), roughness=0.86),
        "chalk_white": make_pbr_material("ChalkWhite", (0.86, 0.86, 0.83, 1.0), roughness=0.95),
        "clock_face": make_pbr_material("ClockFace", (0.85, 0.83, 0.77, 1.0), roughness=0.65),
        "clock_red": make_pbr_material("ClockSecondRed", (0.68, 0.12, 0.10, 1.0), roughness=0.45),
        "fluoro_body": make_pbr_material("TrofferBody", (0.74, 0.75, 0.74, 1.0), roughness=0.48, metallic=0.25),
        "fluoro_tube": make_pbr_material(
            "FluorescentGlow", (0.86, 0.94, 0.96, 1.0), roughness=0.2,
            emission_color=(0.82, 0.93, 0.96, 1.0), emission_strength=3.2,
        ),
        "lamp_glow": make_pbr_material(
            "WarmTungsten", (0.96, 0.82, 0.56, 1.0), roughness=0.25,
            emission_color=(1.0, 0.78, 0.44, 1.0), emission_strength=3.0,
        ),
        "leather_dark": make_pbr_material("LedgerLeather", (0.11, 0.09, 0.08, 1.0), roughness=0.72),
        "blotter_green": make_pbr_material("BlotterGreen", (0.08, 0.16, 0.12, 1.0), roughness=0.82),
        "paper_aged": make_pbr_material("PaperAged", (0.83, 0.79, 0.67, 1.0), roughness=0.88),
        "ribbon_red": make_pbr_material("BookmarkRed", (0.48, 0.08, 0.09, 1.0), roughness=0.78),
        "pencil_red": make_pbr_material("RedPencil", (0.66, 0.12, 0.10, 1.0), roughness=0.50),
        "camera_body": make_pbr_material("DslrBody", (0.05, 0.05, 0.055, 1.0), roughness=0.44, metallic=0.28),
        "camera_grip": make_pbr_material("DslrGrip", (0.035, 0.035, 0.038, 1.0), roughness=0.78),
        "glass_lens": make_pbr_material("DslrGlass", (0.02, 0.06, 0.11, 1.0), roughness=0.06, metallic=0.18),
        "glass_wire": make_pbr_material("DoorGlass", (0.55, 0.62, 0.60, 1.0), roughness=0.18, metallic=0.1),
    }


def _export(out_dir: str, asset_id: str, obj: bpy.types.Object, max_tris: int, report: dict) -> None:
    path = os.path.join(out_dir, f"{asset_id}.glb")
    report[asset_id] = validate_and_export_glb(path, [obj], max_tris=max_tris, has_animations=False)


def build_student_desk(col, mats) -> bpy.types.Object:
    parts = [
        create_box("top", (0.68, 0.48, 0.026), (0.0, 0.0, 0.727), mats["wood_ply"], bevel=0.006, segments=2, col=col),
        create_box("pencil_groove", (0.42, 0.018, 0.006), (0.0, 0.19, 0.738), mats["wood_oak"], bevel=0.002, col=col),
        create_box("basket_bot", (0.56, 0.34, 0.012), (0.0, 0.0, 0.56), mats["steel_dark"], bevel=0.003, col=col),
        create_box("basket_back", (0.56, 0.012, 0.10), (0.0, 0.165, 0.61), mats["steel_dark"], bevel=0.002, col=col),
        create_box("brace_l", (0.02, 0.38, 0.02), (-0.28, 0.0, 0.18), mats["steel_dark"], bevel=0.002, col=col),
        create_box("brace_r", (0.02, 0.38, 0.02), (0.28, 0.0, 0.18), mats["steel_dark"], bevel=0.002, col=col),
    ]
    for sx in (-0.28, 0.28):
        for sy in (-0.19, 0.19):
            parts.append(create_tapered_cylinder("leg", 0.011, 0.015, 0.71, (sx, sy, 0.355), mats["steel_chrome"], segments=12, col=col))
            parts.append(create_cylinder("glide", 0.015, 0.018, (sx, sy, 0.009), mats["camera_grip"], segments=10, col=col))
    desk = join_objects("student_desk", parts, col=col)
    set_origin_bottom_center(desk)
    return desk


def build_classroom_chair(col, mats) -> bpy.types.Object:
    parts = [
        create_curved_panel("seat", 0.42, 0.40, 0.018, 0.024, (0.0, 0.0, 0.44), mats["wood_ply"], subdiv_x=6, subdiv_y=4, bend_axis="x", col=col),
        create_curved_panel("back", 0.41, 0.24, 0.018, -0.028, (0.0, -0.195, 0.72), mats["wood_ply"], subdiv_x=6, subdiv_y=4, bend_axis="x", rotation_euler=(math.pi / 2, 0, 0), col=col),
        create_box("h_brace", (0.36, 0.018, 0.018), (0.0, 0.0, 0.20), mats["steel_chrome"], bevel=0.002, col=col),
    ]
    for sx in (-0.18, 0.18):
        parts.append(create_tapered_cylinder("front_leg", 0.010, 0.013, 0.43, (sx, 0.16, 0.215), mats["steel_chrome"], segments=12, col=col))
        parts.append(create_tapered_cylinder("rear_post", 0.010, 0.013, 0.81, (sx, -0.18, 0.405), mats["steel_chrome"], segments=12, col=col))
        parts.append(create_cylinder("glide_f", 0.014, 0.016, (sx, 0.16, 0.008), mats["camera_grip"], segments=10, col=col))
        parts.append(create_cylinder("glide_b", 0.014, 0.016, (sx, -0.18, 0.008), mats["camera_grip"], segments=10, col=col))
    chair = join_objects("classroom_chair", parts, col=col)
    set_origin_bottom_center(chair)
    return chair


def build_teacher_desk(col, mats) -> bpy.types.Object:
    parts = [
        create_box("top", (1.54, 0.80, 0.044), (0.0, 0.0, 0.742), mats["wood_oak"], bevel=0.006, segments=2, col=col),
        create_box("blotter", (0.64, 0.42, 0.006), (-0.15, 0.06, 0.766), mats["blotter_green"], bevel=0.002, col=col),
        create_box("pedestal_r", (0.44, 0.70, 0.64), (0.50, 0.0, 0.40), mats["wood_oak"], bevel=0.004, col=col),
        create_box("modesty", (1.42, 0.028, 0.48), (0.0, -0.34, 0.46), mats["wood_oak"], bevel=0.003, col=col),
        create_box("center_drawer", (0.62, 0.024, 0.09), (-0.15, 0.355, 0.65), mats["wood_oak"], bevel=0.003, col=col),
        create_box("center_lock", (0.024, 0.01, 0.028), (-0.15, 0.37, 0.66), mats["brass"], bevel=0.001, col=col),
    ]
    for dz in (0.57, 0.39, 0.21):
        parts.append(create_box(f"drawer_f_{dz}", (0.41, 0.024, 0.16), (0.50, 0.355, dz), mats["wood_oak"], bevel=0.003, col=col))
        parts.append(create_box(f"pull_{dz}", (0.12, 0.022, 0.018), (0.50, 0.375, dz), mats["brass"], bevel=0.003, col=col))
    for sx in (-0.70, 0.29, 0.70):
        for sy in (-0.33, 0.33):
            if sx > 0:
                parts.append(create_box("foot", (0.04, 0.04, 0.08), (sx, sy, 0.04), mats["steel_dark"], bevel=0.002, col=col))
            else:
                parts.append(create_box("leg_l", (0.045, 0.045, 0.72), (sx, sy, 0.36), mats["steel_dark"], bevel=0.003, col=col))
    td = join_objects("teacher_desk", parts, col=col)
    set_origin_bottom_center(td)
    return td


def build_wall_clock(col, mats) -> bpy.types.Object:
    parts = [
        create_cylinder("bezel", 0.195, 0.065, (0.0, 0.0, 0.0), mats["aluminum"], segments=28, rotation_euler=(math.pi / 2, 0, 0), col=col),
        create_cylinder("face", 0.168, 0.012, (0.0, 0.024, 0.0), mats["clock_face"], segments=28, rotation_euler=(math.pi / 2, 0, 0), col=col),
        create_cylinder("cap", 0.012, 0.018, (0.0, 0.036, 0.0), mats["brass"], segments=12, rotation_euler=(math.pi / 2, 0, 0), col=col),
        create_box("hand_hr", (0.013, 0.006, 0.095), (0.032, 0.033, 0.025), mats["steel_dark"], bevel=0.001, rotation_euler=(0, 0.85, 0), col=col),
        create_box("hand_min", (0.009, 0.006, 0.135), (-0.025, 0.037, 0.048), mats["steel_dark"], bevel=0.001, rotation_euler=(0, -0.45, 0), col=col),
        create_box("hand_sec", (0.004, 0.004, 0.145), (0.01, 0.040, -0.03), mats["clock_red"], bevel=0.001, col=col),
    ]
    for h in range(12):
        ang = (h / 12.0) * math.tau
        tx = math.sin(ang) * 0.142
        tz = math.cos(ang) * 0.142
        parts.append(create_box(f"tick_{h}", (0.008, 0.005, 0.022 if h % 3 == 0 else 0.012), (tx, 0.031, tz), mats["steel_dark"], bevel=0.001, rotation_euler=(0, -ang, 0), col=col))
    return join_objects("wall_clock", parts, col=col)


def build_fluorescent_troffer(col, mats) -> bpy.types.Object:
    parts = [
        create_box("housing", (1.26, 0.34, 0.068), (0.0, 0.0, 0.0), mats["fluoro_body"], bevel=0.004, col=col),
        create_box("flange_l", (1.28, 0.025, 0.012), (0.0, -0.175, -0.028), mats["fluoro_body"], bevel=0.002, col=col),
        create_box("flange_r", (1.28, 0.025, 0.012), (0.0, 0.175, -0.028), mats["fluoro_body"], bevel=0.002, col=col),
        create_cylinder("tube_1", 0.018, 1.18, (0.0, -0.075, -0.022), mats["fluoro_tube"], segments=12, rotation_euler=(0, math.pi / 2, 0), col=col),
        create_cylinder("tube_2", 0.018, 1.18, (0.0, 0.075, -0.022), mats["fluoro_tube"], segments=12, rotation_euler=(0, math.pi / 2, 0), col=col),
    ]
    for lx in (-0.38, 0.0, 0.38):
        parts.append(create_box(f"louvre_{lx}", (0.012, 0.32, 0.024), (lx, 0.0, -0.026), mats["fluoro_body"], bevel=0.001, col=col))
    return join_objects("fluorescent_troffer", parts, col=col)


def build_pa_speaker(col, mats) -> bpy.types.Object:
    parts = [
        create_box("chassis", (0.29, 0.12, 0.25), (0.0, 0.0, 0.0), mats["locker_grey"], bevel=0.006, col=col),
        create_box("baffle", (0.24, 0.014, 0.20), (0.0, 0.054, 0.0), mats["camera_grip"], bevel=0.002, col=col),
    ]
    for i in range(6):
        sz = -0.075 + i * 0.03
        parts.append(create_box(f"slat_{i}", (0.22, 0.016, 0.010), (0.0, 0.062, sz), mats["aluminum"], bevel=0.001, rotation_euler=(0.25, 0, 0), col=col))
    return join_objects("pa_speaker", parts, col=col)


def build_chalkboard(col, mats) -> bpy.types.Object:
    parts = create_beveled_frame("cb", 3.28, 1.30, 0.045, 0.05, (0.0, 0.01, 0.0), mats["wood_oak"], bevel=0.004, col=col)
    parts.extend([
        create_box("slate", (3.19, 0.024, 1.21), (0.0, 0.0, 0.0), mats["slate"], bevel=0.002, col=col),
        create_box("trough", (3.26, 0.11, 0.032), (0.0, 0.05, -0.64), mats["aluminum"], bevel=0.003, col=col),
        create_box("eraser", (0.14, 0.048, 0.036), (-0.82, 0.06, -0.606), mats["wood_oak"], bevel=0.003, col=col),
        create_box("eraser_felt", (0.135, 0.044, 0.014), (-0.82, 0.06, -0.622), mats["steel_dark"], bevel=0.001, col=col),
        create_cylinder("chalk_1", 0.006, 0.065, (-0.56, 0.06, -0.618), mats["chalk_white"], segments=8, rotation_euler=(0, math.pi / 2, 0.15), col=col),
        create_cylinder("chalk_2", 0.006, 0.048, (-0.44, 0.065, -0.618), mats["chalk_white"], segments=8, rotation_euler=(0, math.pi / 2, -0.22), col=col),
    ])
    return join_objects("chalkboard", parts, col=col)


def build_locker_bank(col, mats) -> bpy.types.Object:
    parts = [
        create_box("plinth", (1.04, 0.39, 0.08), (0.0, 0.0, 0.04), mats["steel_dark"], bevel=0.003, col=col),
        create_box("cabinet", (1.05, 0.42, 1.80), (0.0, 0.0, 0.98), mats["locker_grey"], bevel=0.005, col=col),
        create_box("sloped_cap", (1.06, 0.43, 0.04), (0.0, 0.0, 1.90), mats["locker_grey"], bevel=0.004, col=col),
    ]
    for i, x in enumerate((-0.34, 0.0, 0.34)):
        parts.append(create_box(f"door_{i}", (0.31, 0.022, 1.72), (x, 0.21, 0.98), mats["locker_grey"], bevel=0.003, col=col))
        parts.append(create_box(f"plate_{i}", (0.055, 0.006, 0.028), (x, 0.224, 1.72), mats["aluminum"], bevel=0.001, col=col))
        parts.append(create_box(f"handle_{i}", (0.026, 0.024, 0.095), (x + 0.105, 0.226, 1.04), mats["steel_chrome"], bevel=0.002, col=col))
        for vz in (1.62, 1.58, 1.54, 0.36, 0.32):
            parts.append(create_box(f"vent_{i}_{vz}", (0.18, 0.01, 0.011), (x, 0.222, vz), mats["steel_dark"], bevel=0.001, col=col))
    bank = join_objects("locker_bank", parts, col=col)
    set_origin_bottom_center(bank)
    return bank


def build_attendance_register(col, mats) -> bpy.types.Object:
    parts = [
        create_box("spine", (0.036, 0.34, 0.014), (0.0, 0.0, 0.007), mats["leather_dark"], bevel=0.003, col=col),
        create_box("cover_l", (0.24, 0.34, 0.010), (-0.132, 0.0, 0.006), mats["leather_dark"], bevel=0.002, col=col),
        create_box("cover_r", (0.24, 0.34, 0.010), (0.132, 0.0, 0.006), mats["leather_dark"], bevel=0.002, col=col),
        create_curved_panel("pages_l", 0.22, 0.315, 0.016, -0.016, (-0.122, 0.0, 0.024), mats["paper_aged"], subdiv_x=6, subdiv_y=3, bend_axis="x", col=col),
        create_curved_panel("pages_r", 0.22, 0.315, 0.016, -0.016, (0.122, 0.0, 0.024), mats["paper_aged"], subdiv_x=6, subdiv_y=3, bend_axis="x", col=col),
        create_box("ribbon", (0.014, 0.35, 0.003), (0.04, -0.02, 0.028), mats["ribbon_red"], bevel=0.001, rotation_euler=(0, 0, 0.08), col=col),
        # Hexagonal sharpened red grading pencil
        create_cylinder("pencil_shaft", 0.0045, 0.14, (0.285, -0.02, 0.005), mats["pencil_red"], segments=6, rotation_euler=(math.pi / 2, 0, 0.22), col=col),
        create_tapered_cylinder("pencil_tip", 0.0045, 0.0008, 0.022, (0.302, -0.098, 0.005), mats["wood_ply"], segments=8, rotation_euler=(math.pi / 2, 0, 0.22), col=col),
        create_cylinder("pencil_ferrule", 0.0048, 0.014, (0.268, 0.055, 0.005), mats["brass"], segments=10, rotation_euler=(math.pi / 2, 0, 0.22), col=col),
    ]
    reg = join_objects("attendance_register", parts, col=col)
    set_origin_bottom_center(reg)
    return reg


def build_apartment_desk(col, mats) -> bpy.types.Object:
    parts = [
        create_box("top", (1.38, 0.70, 0.038), (0.0, 0.0, 0.741), mats["wood_oak"], bevel=0.006, segments=2, col=col),
        create_box("apron", (1.24, 0.56, 0.10), (0.0, 0.0, 0.675), mats["wood_oak"], bevel=0.003, col=col),
        create_box("drawer_f", (0.52, 0.02, 0.08), (-0.32, 0.29, 0.675), mats["wood_oak"], bevel=0.003, col=col),
        create_cylinder("drawer_knob", 0.014, 0.022, (-0.32, 0.308, 0.675), mats["brass"], segments=12, rotation_euler=(math.pi / 2, 0, 0), col=col),
        create_box("notebook_1", (0.22, 0.30, 0.016), (-0.42, -0.06, 0.768), mats["leather_dark"], bevel=0.002, rotation_euler=(0, 0, 0.14), col=col),
        create_box("notebook_2", (0.20, 0.27, 0.012), (-0.40, -0.04, 0.782), mats["paper_aged"], bevel=0.002, rotation_euler=(0, 0, -0.08), col=col),
    ]
    for sx in (-0.61, 0.61):
        for sy in (-0.27, 0.27):
            parts.append(create_tapered_cylinder("leg", 0.018, 0.028, 0.72, (sx, sy, 0.36), mats["wood_oak"], segments=8, col=col))
    ad = join_objects("apartment_desk", parts, col=col)
    set_origin_bottom_center(ad)
    return ad


def build_desk_lamp(col, mats) -> bpy.types.Object:
    parts = [
        create_tapered_cylinder("base", 0.10, 0.085, 0.026, (0.0, 0.0, 0.013), mats["steel_dark"], segments=22, col=col),
        create_cylinder("switch", 0.010, 0.012, (0.04, 0.045, 0.028), mats["brass"], segments=10, col=col),
        create_cylinder("arm_low", 0.010, 0.22, (0.0, -0.03, 0.125), mats["brass"], segments=12, rotation_euler=(-0.22, 0, 0), col=col),
        create_cylinder("knuckle", 0.016, 0.028, (0.0, -0.055, 0.23), mats["brass"], segments=12, rotation_euler=(0, math.pi / 2, 0), col=col),
        create_cylinder("arm_up", 0.009, 0.19, (0.0, -0.01, 0.315), mats["brass"], segments=12, rotation_euler=(0.48, 0, 0), col=col),
        create_hollow_cone("shade", 0.095, 0.042, 0.145, 0.005, (0.0, 0.065, 0.36), mats["steel_dark"], segments=22, rotation_euler=(0.55, 0, 0), col=col),
        create_cylinder("bulb", 0.026, 0.042, (0.0, 0.075, 0.335), mats["lamp_glow"], segments=14, rotation_euler=(0.55, 0, 0), col=col),
    ]
    lamp = join_objects("desk_lamp", parts, col=col)
    set_origin_bottom_center(lamp)
    return lamp


def build_dslr_camera(col, mats) -> bpy.types.Object:
    parts = [
        create_box("body", (0.146, 0.062, 0.102), (0.0, 0.0, 0.051), mats["camera_body"], bevel=0.006, segments=2, col=col),
        create_box("grip", (0.036, 0.082, 0.098), (-0.056, 0.014, 0.050), mats["camera_grip"], bevel=0.008, segments=2, col=col),
        create_box("pentaprism", (0.064, 0.058, 0.034), (0.0, 0.002, 0.116), mats["camera_body"], bevel=0.005, col=col),
        create_box("hot_shoe", (0.024, 0.024, 0.006), (0.0, 0.002, 0.135), mats["steel_chrome"], bevel=0.001, col=col),
        create_box("eyepiece", (0.028, 0.014, 0.020), (0.0, -0.034, 0.092), mats["camera_grip"], bevel=0.003, col=col),
        create_cylinder("lens_mount", 0.038, 0.016, (0.008, 0.038, 0.054), mats["steel_chrome"], segments=20, rotation_euler=(math.pi / 2, 0, 0), col=col),
        create_cylinder("lens_barrel", 0.034, 0.058, (0.008, 0.068, 0.054), mats["camera_body"], segments=22, rotation_euler=(math.pi / 2, 0, 0), col=col),
        create_cylinder("focus_ring", 0.0355, 0.022, (0.008, 0.072, 0.054), mats["camera_grip"], segments=22, rotation_euler=(math.pi / 2, 0, 0), col=col),
        create_cylinder("lens_glass", 0.026, 0.008, (0.008, 0.094, 0.054), mats["glass_lens"], segments=20, rotation_euler=(math.pi / 2, 0, 0), col=col),
        create_cylinder("shutter_btn", 0.007, 0.008, (-0.054, 0.036, 0.104), mats["steel_chrome"], segments=12, col=col),
        create_cylinder("mode_dial", 0.014, 0.012, (0.048, -0.004, 0.108), mats["aluminum"], segments=14, col=col),
    ]
    cam = join_objects("dslr_camera", parts, col=col)
    set_origin_bottom_center(cam)
    return cam


def build_school_door(col, mats) -> bpy.types.Object:
    parts = [
        create_box("stile_l", (0.15, 0.046, 2.08), (0.075, 0.0, 1.04), mats["wood_door"], bevel=0.003, col=col),
        create_box("stile_r", (0.15, 0.046, 2.08), (0.825, 0.0, 1.04), mats["wood_door"], bevel=0.003, col=col),
        create_box("rail_bot", (0.60, 0.046, 1.18), (0.45, 0.0, 0.59), mats["wood_door"], bevel=0.003, col=col),
        create_box("rail_top", (0.60, 0.046, 0.22), (0.45, 0.0, 1.97), mats["wood_door"], bevel=0.003, col=col),
        create_box("kick_plate_f", (0.86, 0.006, 0.22), (0.45, 0.025, 0.11), mats["aluminum"], bevel=0.001, col=col),
        create_box("kick_plate_b", (0.86, 0.006, 0.22), (0.45, -0.025, 0.11), mats["aluminum"], bevel=0.001, col=col),
        create_box("window_pane", (0.58, 0.012, 0.66), (0.45, 0.0, 1.52), mats["glass_wire"], bevel=0.001, col=col),
        create_box("muntin_v", (0.014, 0.022, 0.66), (0.45, 0.0, 1.52), mats["wood_door"], bevel=0.001, col=col),
        create_box("muntin_h", (0.58, 0.022, 0.014), (0.45, 0.0, 1.52), mats["wood_door"], bevel=0.001, col=col),
        create_box("escutcheon_f", (0.045, 0.008, 0.16), (0.80, 0.027, 1.02), mats["brass"], bevel=0.002, col=col),
        create_box("escutcheon_b", (0.045, 0.008, 0.16), (0.80, -0.027, 1.02), mats["brass"], bevel=0.002, col=col),
        create_box("handle_f", (0.125, 0.026, 0.020), (0.76, 0.048, 1.02), mats["brass"], bevel=0.003, col=col),
        create_box("handle_b", (0.125, 0.026, 0.020), (0.76, -0.048, 1.02), mats["brass"], bevel=0.003, col=col),
    ]
    for hz in (0.30, 1.04, 1.78):
        parts.append(create_cylinder(f"hinge_{hz}", 0.012, 0.09, (0.0, 0.025, hz), mats["brass"], segments=10, col=col))
    door = join_objects("school_door", parts, col=col)
    set_origin_hinge_edge(door)
    return door


def build_all_props(out_dir: str) -> dict:
    """Build and export all 13 refined props sequentially into out_dir."""
    builders = [
        ("student_desk", build_student_desk, 3200),
        ("classroom_chair", build_classroom_chair, 3200),
        ("teacher_desk", build_teacher_desk, 4000),
        ("wall_clock", build_wall_clock, 2600),
        ("fluorescent_troffer", build_fluorescent_troffer, 1600),
        ("pa_speaker", build_pa_speaker, 1800),
        ("chalkboard", build_chalkboard, 2000),
        ("locker_bank", build_locker_bank, 3600),
        ("attendance_register", build_attendance_register, 3200),
        ("apartment_desk", build_apartment_desk, 2400),
        ("desk_lamp", build_desk_lamp, 3600),
        ("dslr_camera", build_dslr_camera, 4200),
        ("school_door", build_school_door, 2600),
    ]
    report = {}
    for asset_id, fn, max_tris in builders:
        reset_scene()
        col = ensure_collection(asset_id)
        mats = _materials()
        obj = fn(col, mats)
        _export(out_dir, asset_id, obj, max_tris, report)
    return report
