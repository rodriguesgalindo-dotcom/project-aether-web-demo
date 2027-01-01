from __future__ import annotations

import argparse
import json
import sys
from dataclasses import dataclass
from pathlib import Path
from typing import Any

from jsonschema import Draft202012Validator

RARITY_ORDER: dict[str, int] = {
    "comum": 0, "incomum": 1, "raro": 2, "excepcional": 3,
    "ultra_raro": 4, "lendario": 5, "epico": 6,
}

DEFAULT_ZONE_CAPS: dict[int, dict[str, Any]] = {
    0: {"max_visual": "raro", "max_stat": "incomum", "max_mechanics": "raro",
        "allow_set_piece_visual_override": True, "require_trade_off_on_elevated_visual": True},
    1: {"max_visual": "excepcional", "max_stat": "raro", "max_mechanics": "excepcional",
        "allow_set_piece_visual_override": True, "require_trade_off_on_elevated_visual": True},
}


@dataclass
class AuditFinding:
    file_path: Path
    entity_id: str
    severity: str
    code: str
    message: str


def load_json(path: Path) -> Any:
    with path.open("r", encoding="utf-8") as handle:
        return json.load(handle)


def iter_entity_records(payload: Any) -> list[tuple[str, Any]]:
    if isinstance(payload, list):
        return [(f"[{index}]", item) for index, item in enumerate(payload)]
    if isinstance(payload, dict):
        return [("<root>", payload)]
    return [("<root>", payload)]


def rarity_rank(value: str | None) -> int:
    return RARITY_ORDER.get(value, -1) if value is not None else -1


def audit_entity(file_path: Path, index_label: str, entity: Any,
                 validator: Draft202012Validator,
                 zone_caps: dict[int, dict[str, Any]],
                 fallback_cap: dict[str, Any]) -> list[AuditFinding]:
    findings: list[AuditFinding] = []
    entity_id = entity.get("id", index_label) if isinstance(entity, dict) else index_label
    errors = sorted(validator.iter_errors(entity), key=lambda error: list(error.path))
    for error in errors:
        path_str = ".".join(str(part) for part in error.path) or "<root>"
        findings.append(AuditFinding(file_path, entity_id, "ERROR", "SCHEMA_INVALID",
                                     f"{path_str}: {error.message}"))
    if findings or not isinstance(entity, dict):
        return findings

    presentation = entity["presentation"]
    stats = entity["stat_profile"]
    effects = entity["effects_profile"]
    rules = entity["progression_rules"]
    visual = presentation["visual_rarity"]
    override_reason = presentation["visual_override_reason"]
    stat_ref = stats["stat_tier_reference"]
    mechanics_ref = effects["mechanics_tier_reference"]
    trade_offs = stats["trade_offs"]
    min_zone, max_zone = rules["min_zone_tier"], rules["max_zone_tier"]

    if min_zone > max_zone:
        return [AuditFinding(file_path, entity_id, "ERROR", "ZONE_RANGE_INVALID",
                             f"min_zone_tier ({min_zone}) > max_zone_tier ({max_zone}).")]

    for zone_tier in range(min_zone, max_zone + 1):
        cap = zone_caps.get(zone_tier, fallback_cap)
        visual_cap = rarity_rank(cap["max_visual"])
        stat_cap = rarity_rank(cap["max_stat"])
        mechanics_cap = rarity_rank(cap["max_mechanics"])

        if rarity_rank(visual) > visual_cap:
            allowed_override = (
                cap.get("allow_set_piece_visual_override", False)
                and override_reason in {"set_piece", "narrative_relic"}
                and rarity_rank(visual) == visual_cap + 1
            )
            findings.append(AuditFinding(
                file_path, entity_id, "WARN" if allowed_override else "ERROR",
                "VISUAL_CAP_EXCEEDED",
                f"Zona {zone_tier}: visual_rarity='{visual}' excede teto "
                f"'{cap['max_visual']}' (override='{override_reason}')."))

        if rarity_rank(stat_ref) > stat_cap:
            findings.append(AuditFinding(
                file_path, entity_id, "ERROR", "STAT_CAP_EXCEEDED",
                f"Zona {zone_tier}: stat_tier_reference='{stat_ref}' excede teto '{cap['max_stat']}'."))

        if rarity_rank(mechanics_ref) > mechanics_cap:
            findings.append(AuditFinding(
                file_path, entity_id, "ERROR", "MECHANICS_CAP_EXCEEDED",
                f"Zona {zone_tier}: mechanics_tier_reference='{mechanics_ref}' "
                f"excede teto '{cap['max_mechanics']}'."))

        if (cap.get("require_trade_off_on_elevated_visual", False)
                and rarity_rank(visual) >= RARITY_ORDER["raro"] and not trade_offs):
            findings.append(AuditFinding(
                file_path, entity_id, "WARN", "MISSING_TRADE_OFF",
                f"Zona {zone_tier}: visual_rarity='{visual}' sem trade_offs em stat_profile; "
                "verifique possível inflação linear de atributos."))
            break

    return findings


def collect_json_files(data_dir: Path, schema_path: Path) -> list[Path]:
    resolved_schema = schema_path.resolve()
    return sorted(path for path in data_dir.rglob("*.json")
                  if path.is_file() and path.resolve() != resolved_schema)


def main() -> int:
    parser = argparse.ArgumentParser(description="Valida e audita JSONs de entidades do Project Aether.")
    parser.add_argument("--schema", required=True, type=Path, help="Caminho do JSON Schema.")
    parser.add_argument("--data-dir", required=True, type=Path, help="Diretório contendo somente JSONs de entidades.")
    parser.add_argument("--zone-caps", type=Path, default=None, help="JSON opcional sobrescrevendo tetos por zona.")
    parser.add_argument("--strict", action="store_true", help="Falha também em avisos (WARN).")
    args = parser.parse_args()

    try:
        schema = load_json(args.schema)
        Draft202012Validator.check_schema(schema)
        validator = Draft202012Validator(schema)
        zone_caps = dict(DEFAULT_ZONE_CAPS)
        if args.zone_caps is not None:
            for key, value in load_json(args.zone_caps).items():
                zone_caps[int(key)] = value
    except Exception as exc:
        print(f"Falha ao carregar schema/configuração: {exc}", file=sys.stderr)
        return 2

    fallback_cap = {"max_visual": "epico", "max_stat": "epico", "max_mechanics": "epico",
                    "allow_set_piece_visual_override": False,
                    "require_trade_off_on_elevated_visual": False}
    files = collect_json_files(args.data_dir, args.schema)
    if not files:
        print(f"Nenhum arquivo JSON encontrado em {args.data_dir}", file=sys.stderr)
        return 2

    findings: list[AuditFinding] = []
    total_entities = 0
    for file_path in files:
        try:
            records = iter_entity_records(load_json(file_path))
        except Exception as exc:
            findings.append(AuditFinding(file_path, "<parse>", "ERROR", "JSON_PARSE_ERROR", str(exc)))
            continue
        total_entities += len(records)
        for label, entity in records:
            findings.extend(audit_entity(file_path, label, entity, validator, zone_caps, fallback_cap))

    for finding in findings:
        print(f"[{finding.severity}] {finding.file_path} ({finding.entity_id}) "
              f"[{finding.code}]: {finding.message}")
    errors = sum(item.severity == "ERROR" for item in findings)
    warnings = sum(item.severity == "WARN" for item in findings)
    print(f"\\nResumo: {len(files)} arquivo(s), {total_entities} entidade(s), "
          f"{errors} erro(s), {warnings} aviso(s).")
    return 1 if errors or (args.strict and warnings) else 0


if __name__ == "__main__":
    raise SystemExit(main())
