"""Build 7 architectural & environmental models for Alderbrook Municipal School No. 14 & Apartment."""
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
    create_beveled_frame,
    join_objects,
    set_origin_bottom_center,
    set_origin_top_center,
    validate_and_export_glb,
)


def _arch_materials():
    return {
        "steel_frame": make_pbr_material("ArchSteelFrame", (0.24, 0.26, 0.27, 1.0), roughness=0.48, metallic=0.55),
        "concrete_sill": make_pbr_material("ArchConcreteSill", (0.45, 0.45, 0.43, 1.0), roughness=0.88),
        "mullion_alum": make_pbr_material("ArchMullionAlum", (0.56, 0.58, 0.60, 1.0), roughness=0.38, metallic=0.82),
        "glass_dark": make_pbr_material("ArchRainGlass", (0.06, 0.10, 0.14, 1.0), roughness=0.10, metallic=0.12),
        "glass_frosted": make_pbr_material("ArchFrostedGlass", (0.58, 0.64, 0.62, 1.0), roughness=0.36, metallic=0.05),
        "cast_iron": make_pbr_material("CastIronRadiator", (0.28, 0.29, 0.28, 1.0), roughness=0.62, metallic=0.45),
        "brass": make_pbr_material("ArchBrass", (0.64, 0.50, 0.22, 1.0), roughness=0.32, metallic=0.88),
        "exit_housing": make_pbr_material("ExitHousing", (0.76, 0.76, 0.74, 1.0), roughness=0.45, metallic=0.35),
        "exit_glow": make_pbr_material(
            "ExitRedGlow",
            (0.85, 0.08, 0.08, 1.0),
            roughness=0.22,
            emission_color=(0.95, 0.09, 0.07, 1.0),
            emission_strength=3.4,
        ),
        "oak": make_pbr_material("ArchOak", (0.27, 0.18, 0.10, 1.0), roughness=0.56),
        "cork": make_pbr_material("ArchCork", (0.48, 0.35, 0.21, 1.0), roughness=0.92),
        "paper_notice": make_pbr_material("ArchNoticePaper", (0.83, 0.80, 0.70, 1.0), roughness=0.88),
        "paper_yellow": make_pbr_material("ArchYellowPaper", (0.82, 0.74, 0.48, 1.0), roughness=0.86),
        "pin_red": make_pbr_material("ArchPinRed", (0.68, 0.11, 0.11, 1.0), roughness=0.38),
        "wrought_iron": make_pbr_material("WroughtIron", (0.07, 0.075, 0.08, 1.0), roughness=0.58, metallic=0.78),
        "leather_fob": make_pbr_material("LeatherFob", (0.14, 0.08, 0.06, 1.0), roughness=0.74),
    }


def build_door_frame(col, mats) -> bpy.types.Object:
    # Recessed institutional steel jamb + overhead frosted transom (1.06m x 2.55m x 0.24m)
    parts = [
        create_box("jamb_l", (0.065, 0.24, 2.55), (-0.50, 0.0, 1.275), mats["steel_frame"], bevel=0.004, col=col),
        create_box("jamb_r", (0.065, 0.24, 2.55), (0.50, 0.0, 1.275), mats["steel_frame"], bevel=0.004, col=col),
        create_box("header", (1.065, 0.24, 0.065), (0.0, 0.0, 2.5175), mats["steel_frame"], bevel=0.004, col=col),
        create_box("transom_bar", (0.94, 0.22, 0.055), (0.0, 0.0, 2.12), mats["steel_frame"], bevel=0.003, col=col),
        create_box("transom_glass", (0.92, 0.016, 0.34), (0.0, 0.0, 2.31), mats["glass_frosted"], bevel=0.001, col=col),
        create_box("transom_muntin", (0.022, 0.03, 0.34), (0.0, 0.0, 2.31), mats["mullion_alum"], bevel=0.001, col=col),
        create_box("threshold", (0.96, 0.24, 0.014), (0.0, 0.0, 0.007), mats["mullion_alum"], bevel=0.002, col=col),
    ]
    obj = join_objects("door_frame", parts, col=col)
    set_origin_bottom_center(obj)
    return obj


def build_corridor_window(col, mats) -> bpy.types.Object:
    parts = create_beveled_frame("win", 1.80, 1.50, 0.07, 0.20, (0.0, 0.0, 0.75), mats["steel_frame"], bevel=0.004, col=col)
    parts.extend([
        create_box("sill", (1.92, 0.26, 0.055), (0.0, 0.02, 0.0275), mats["concrete_sill"], bevel=0.005, col=col),
        create_box("glass_pane", (1.66, 0.014, 1.36), (0.0, 0.0, 0.75), mats["glass_dark"], bevel=0.001, col=col),
        create_box("mullion_v", (0.032, 0.05, 1.36), (0.0, 0.0, 0.75), mats["mullion_alum"], bevel=0.002, col=col),
        create_box("mullion_h", (1.66, 0.05, 0.032), (0.0, 0.0, 0.85), mats["mullion_alum"], bevel=0.002, col=col),
    ])
    obj = join_objects("corridor_window", parts, col=col)
    set_origin_bottom_center(obj)
    return obj


def build_wall_radiator(col, mats) -> bpy.types.Object:
    parts = [
        create_box("manifold_top", (1.06, 0.04, 0.04), (0.0, 0.0, 0.56), mats["cast_iron"], bevel=0.006, col=col),
        create_box("manifold_bot", (1.06, 0.04, 0.04), (0.0, 0.0, 0.12), mats["cast_iron"], bevel=0.006, col=col),
        create_cylinder("valve_stem", 0.014, 0.09, (-0.56, 0.0, 0.14), mats["brass"], segments=10, rotation_euler=(0, math.pi / 2, 0), col=col),
        create_cylinder("valve_wheel", 0.038, 0.014, (-0.58, 0.0, 0.19), mats["brass"], segments=12, col=col),
    ]
    for i in range(10):
        x = -0.45 + i * 0.10
        parts.append(create_box(f"fin_{i}", (0.038, 0.14, 0.52), (x, 0.0, 0.34), mats["cast_iron"], bevel=0.006, col=col))
    for fx in (-0.42, 0.42):
        parts.append(create_box(f"foot_{fx}", (0.045, 0.12, 0.10), (fx, 0.0, 0.05), mats["cast_iron"], bevel=0.003, col=col))
    obj = join_objects("wall_radiator", parts, col=col)
    set_origin_bottom_center(obj)
    return obj


def build_exit_sign(col, mats) -> bpy.types.Object:
    parts = [
        create_box("canopy", (0.14, 0.06, 0.025), (0.0, 0.0, 0.255), mats["exit_housing"], bevel=0.003, col=col),
        create_cylinder("stem_l", 0.008, 0.06, (-0.11, 0.0, 0.22), mats["mullion_alum"], segments=8, col=col),
        create_cylinder("stem_r", 0.008, 0.06, (0.11, 0.0, 0.22), mats["mullion_alum"], segments=8, col=col),
        create_box("housing", (0.38, 0.08, 0.20), (0.0, 0.0, 0.10), mats["exit_housing"], bevel=0.004, col=col),
        create_box("face_f", (0.33, 0.012, 0.15), (0.0, 0.042, 0.10), mats["exit_glow"], bevel=0.002, col=col),
        create_box("face_b", (0.33, 0.012, 0.15), (0.0, -0.042, 0.10), mats["exit_glow"], bevel=0.002, col=col),
    ]
    obj = join_objects("exit_sign", parts, col=col)
    set_origin_top_center(obj)
    return obj


def build_bulletin_board(col, mats) -> bpy.types.Object:
    parts = create_beveled_frame("bb", 1.32, 0.92, 0.045, 0.04, (0.0, 0.0, 0.0), mats["oak"], bevel=0.003, col=col)
    parts.extend([
        create_box("cork", (1.23, 0.022, 0.83), (0.0, -0.004, 0.0), mats["cork"], bevel=0.001, col=col),
        create_box("notice_1", (0.26, 0.005, 0.34), (-0.36, 0.010, 0.12), mats["paper_notice"], bevel=0.001, rotation_euler=(0, 0.04, 0), col=col),
        create_box("notice_2", (0.28, 0.005, 0.22), (0.02, 0.010, 0.16), mats["paper_yellow"], bevel=0.001, rotation_euler=(0, -0.05, 0), col=col),
        create_box("notice_3", (0.24, 0.005, 0.30), (0.36, 0.010, -0.08), mats["paper_notice"], bevel=0.001, rotation_euler=(0, 0.02, 0), col=col),
        create_cylinder("pin_1", 0.008, 0.014, (-0.36, 0.016, 0.27), mats["pin_red"], segments=8, rotation_euler=(math.pi / 2, 0, 0), col=col),
        create_cylinder("pin_2", 0.008, 0.014, (0.02, 0.016, 0.25), mats["pin_red"], segments=8, rotation_euler=(math.pi / 2, 0, 0), col=col),
        create_cylinder("pin_3", 0.008, 0.014, (0.36, 0.016, 0.05), mats["pin_red"], segments=8, rotation_euler=(math.pi / 2, 0, 0), col=col),
    ])
    return join_objects("bulletin_board", parts, col=col)


def build_school_gate(col, mats) -> bpy.types.Object:
    parts = [
        create_box("pillar_l", (0.36, 0.36, 2.35), (-1.65, 0.0, 1.175), mats["concrete_sill"], bevel=0.012, col=col),
        create_box("pillar_r", (0.36, 0.36, 2.35), (1.65, 0.0, 1.175), mats["concrete_sill"], bevel=0.012, col=col),
        create_box("cap_l", (0.42, 0.42, 0.07), (-1.65, 0.0, 2.385), mats["concrete_sill"], bevel=0.008, col=col),
        create_box("cap_r", (0.42, 0.42, 0.07), (1.65, 0.0, 2.385), mats["concrete_sill"], bevel=0.008, col=col),
    ]
    # Left & right wrought-iron leaves slightly ajar at center for walking through
    for leaf_idx, (base_x, yaw) in enumerate(((-1.42, -0.24), (1.42, 0.22))):
        sign = 1 if leaf_idx == 0 else -1
        for rail_z in (0.28, 1.05, 1.85):
            cx = base_x + sign * 0.62 * math.cos(yaw)
            cy = sign * 0.62 * math.sin(yaw)
            parts.append(create_box(f"rail_{leaf_idx}_{rail_z}", (1.24, 0.032, 0.038), (cx, cy, rail_z), mats["wrought_iron"], bevel=0.003, rotation_euler=(0, 0, yaw), col=col))
        for p in range(6):
            dist = 0.14 + p * 0.20
            px = base_x + sign * dist * math.cos(yaw)
            py = sign * dist * math.sin(yaw)
            parts.append(create_cylinder(f"picket_{leaf_idx}_{p}", 0.012, 1.98, (px, py, 1.08), mats["wrought_iron"], segments=8, col=col))
            parts.append(create_tapered_cylinder(f"finial_{leaf_idx}_{p}", 0.016, 0.002, 0.08, (px, py, 2.11), mats["wrought_iron"], segments=8, col=col))
    obj = join_objects("school_gate", parts, col=col)
    set_origin_bottom_center(obj)
    return obj


def build_key_ring(col, mats) -> bpy.types.Object:
    parts = [
        create_cylinder("ring", 0.022, 0.005, (0.0, 0.0, 0.003), mats["mullion_alum"], segments=16, col=col),
        create_box("fob", (0.036, 0.056, 0.007), (-0.036, -0.022, 0.004), mats["leather_fob"], bevel=0.002, rotation_euler=(0, 0, 0.35), col=col),
    ]
    for i, ang in enumerate((-0.3, 0.15, 0.65)):
        kx = math.cos(ang) * 0.042
        ky = math.sin(ang) * 0.042
        parts.append(create_cylinder(f"khead_{i}", 0.013, 0.004, (kx * 0.55, ky * 0.55, 0.004 + i * 0.002), mats["brass"], segments=10, col=col))
        parts.append(create_box(f"kblade_{i}", (0.048, 0.009, 0.0035), (kx, ky, 0.004 + i * 0.002), mats["brass"], bevel=0.001, rotation_euler=(0, 0, ang), col=col))
    obj = join_objects("key_ring", parts, col=col)
    set_origin_bottom_center(obj)
    return obj


def build_all_architecture(out_dir: str) -> dict:
    """Build and export all 7 architectural & environmental models."""
    builders = [
        ("door_frame", build_door_frame, 2000),
        ("corridor_window", build_corridor_window, 2200),
        ("wall_radiator", build_wall_radiator, 4000),
        ("exit_sign", build_exit_sign, 1500),
        ("bulletin_board", build_bulletin_board, 1800),
        ("school_gate", build_school_gate, 5000),
        ("key_ring", build_key_ring, 1500),
    ]
    report = {}
    for asset_id, fn, max_tris in builders:
        reset_scene()
        col = ensure_collection(asset_id)
        mats = _arch_materials()
        obj = fn(col, mats)
        path = os.path.join(out_dir, f"{asset_id}.glb")
        report[asset_id] = validate_and_export_glb(path, [obj], max_tris=max_tris, has_animations=False)
    return report
