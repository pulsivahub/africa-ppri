"""
Africa PPRI — Excel to JSON Export Script
==========================================
Reads the PPRI master workbook and assembles one nested JSON record
per mechanism, then writes south-africa-v3.json ready for the API.

Usage:
    python export_to_json.py <input.xlsx> <output.json>

Example:
    python export_to_json.py ppri_south_africa.xlsx ../data/south-africa-v3.json
"""

import sys
import json
import pandas as pd
from datetime import datetime, date

def safe(val):
    """Convert Excel cell values to clean Python types."""
    if pd.isna(val) if not isinstance(val, (list, dict)) else False:
        return None
    if isinstance(val, (date, datetime)):
        return str(val)[:10]
    if isinstance(val, float) and val == int(val):
        return int(val)
    return val

def read_sheet(wb, sheet_name):
    """Read a sheet, skipping the title row (row 1) and description row (row 3).
    Returns a list of dicts using row 2 as headers."""
    df = wb[sheet_name]
    # row 1 = title (merged), row 2 = headers, row 3 = descriptions, row 4+ = data
    df.columns = df.iloc[0]          # row index 0 = Excel row 2 (headers)
    df = df.iloc[2:].reset_index(drop=True)   # skip desc row, keep data
    df.columns = [str(c).strip() if c else f"col_{i}"
                  for i, c in enumerate(df.columns)]
    return df

def load_workbook(path):
    """Load all sheets as DataFrames, header at Excel row 2."""
    sheets = pd.read_excel(path, sheet_name=None, header=None)
    return {name: read_sheet(sheets, name) for name in sheets
            if name not in ("README", "controlled_vocabularies")}

def to_bool(val):
    if val is None:
        return None
    if isinstance(val, bool):
        return val
    if str(val).strip().upper() in ("TRUE", "YES", "1"):
        return True
    if str(val).strip().upper() in ("FALSE", "NO", "0"):
        return False
    return None

def clean_array(val):
    """Turn a comma-separated string into a list."""
    if not val or pd.isna(val) if not isinstance(val, (list, dict)) else False:
        return []
    return [v.strip() for v in str(val).split(",") if v.strip()]

def build_mechanism(row):
    """Build the core mechanism object from a mechanisms sheet row."""
    return {
        "id":                           safe(row.get("id")),
        "country_code":                 safe(row.get("country_code")),
        "chapter":                      safe(row.get("chapter")),
        "section_ref":                  safe(row.get("section_ref")),
        "right_ids":                    clean_array(row.get("right_ids")),
        "plain_language_right":         safe(row.get("plain_language_right")),
        "mechanism_type":               safe(row.get("mechanism_type")),
        "title":                        safe(row.get("title")),
        "plain_summary":                safe(row.get("plain_summary")),
        "urgency":                      safe(row.get("urgency")),
        "time_estimate_weeks":          safe(row.get("time_estimate_weeks")),
        "access": {
            "requires_lawyer":          to_bool(row.get("requires_lawyer")),
            "lawyer_recommended":       to_bool(row.get("lawyer_recommended")),
            "free_help_possible":       to_bool(row.get("free_help_possible")),
            "official_deadline_exists": to_bool(row.get("official_deadline_exists")),
            "deadline_notes":           safe(row.get("deadline_notes")),
            "cost_level":               safe(row.get("cost_level")),
            "difficulty_bureaucratic":  safe(row.get("difficulty_bureaucratic")),
            "difficulty_emotional":     safe(row.get("difficulty_emotional")),
            "access_modes":             clean_array(row.get("access_modes")),
            "language_primary":         safe(row.get("language_primary")),
            "language_notes":           safe(row.get("language_notes")),
            "what_to_bring":            safe(row.get("what_to_bring")),
        },
        "citizen_rights_in_process":    safe(row.get("citizen_rights_in_process")),
        "example_scenario":             safe(row.get("example_scenario")),
        "common_misunderstanding":      safe(row.get("common_misunderstanding")),
        "regional_variation":           safe(row.get("regional_variation")),
        "court_of_last_resort":         safe(row.get("court_of_last_resort")),
        "practical_notes":              safe(row.get("practical_notes")),
        "education_only_note":          safe(row.get("education_only_note")),
        "metadata": {
            "confidence_level":         safe(row.get("confidence_level")),
            "last_verified":            safe(row.get("last_verified")),
            "verified_by":              safe(row.get("verified_by")),
            "review_status":            safe(row.get("review_status")),
            "not_legal_advice":         to_bool(row.get("not_legal_advice")),
        },
        # These get populated from other sheets
        "access_steps":     [],
        "help_sources":     [],
        "legal_basis":      [],
        "when_this_fails":  [],
    }

def attach_steps(mechanisms, steps_df):
    """Attach access_steps rows to their mechanism."""
    for _, row in steps_df.iterrows():
        mid = safe(row.get("mechanism_id"))
        if not mid or mid not in mechanisms:
            continue
        mechanisms[mid]["access_steps"].append({
            "step_number":          safe(row.get("step_number")),
            "step_title":           safe(row.get("step_title")),
            "step_description":     safe(row.get("step_description")),
            "who_does_it":          safe(row.get("who_does_it")),
            "what_to_bring_at_step": safe(row.get("what_to_bring_at_step")),
            "notes":                safe(row.get("notes")),
        })
    # Sort steps by step_number
    for mid in mechanisms:
        mechanisms[mid]["access_steps"].sort(
            key=lambda s: s["step_number"] or 0)

def attach_help(mechanisms, help_df):
    """Attach help_sources rows to their mechanism."""
    for _, row in help_df.iterrows():
        mid = safe(row.get("mechanism_id"))
        if not mid or mid not in mechanisms:
            continue
        mechanisms[mid]["help_sources"].append({
            "organization":     safe(row.get("organization")),
            "url":              safe(row.get("url")),
            "phone":            safe(row.get("phone")),
            "email":            safe(row.get("email")),
            "service_type":     safe(row.get("service_type")),
            "free_to_use":      to_bool(row.get("free_to_use")),
            "eligibility_notes": safe(row.get("eligibility_notes")),
            "applicable_when":  safe(row.get("applicable_when")),
        })

def attach_legal(mechanisms, legal_df):
    """Attach legal_basis rows to their mechanism."""
    for _, row in legal_df.iterrows():
        mid = safe(row.get("mechanism_id"))
        if not mid or mid not in mechanisms:
            continue
        mechanisms[mid]["legal_basis"].append({
            "source_type":          safe(row.get("source_type")),
            "citation":             safe(row.get("citation")),
            "url":                  safe(row.get("url")),
            "section_number":       safe(row.get("section_number")),
            "verified":             to_bool(row.get("verified")),
            "verification_notes":   safe(row.get("verification_notes")),
        })

def attach_failures(mechanisms, fail_df):
    """Attach failure_modes rows to their mechanism."""
    for _, row in fail_df.iterrows():
        mid = safe(row.get("mechanism_id"))
        if not mid or mid not in mechanisms:
            continue
        mechanisms[mid]["when_this_fails"].append({
            "failure_type":         safe(row.get("failure_type")),
            "what_happens":         safe(row.get("what_happens")),
            "what_to_do":           safe(row.get("what_to_do")),
            "urgency_level":        safe(row.get("urgency_level")),
            "escalation_to":        safe(row.get("escalation_to")),
            "civil_society_help":   safe(row.get("civil_society_help")),
            "notes":                safe(row.get("notes")),
        })

def attach_situations(situations_list, sit_df):
    """Build citizen_situations array."""
    for _, row in sit_df.iterrows():
        sid = safe(row.get("situation_id"))
        if not sid:
            continue
        situations_list.append({
            "situation_id":             sid,
            "country_code":             safe(row.get("country_code")),
            "situation_plain":          safe(row.get("situation_plain")),
            "urgency":                  safe(row.get("urgency")),
            "right_ids":                clean_array(row.get("right_ids")),
            "primary_mechanism_id":     safe(row.get("primary_mechanism_id")),
            "also_see_mechanism_ids":   clean_array(row.get("also_see_mechanism_ids")),
            "first_step":               safe(row.get("first_step")),
            "civil_society_support_ids": clean_array(row.get("civil_society_support_ids")),
            "important_to_know":        safe(row.get("important_to_know")),
        })

def export(input_path, output_path):
    print(f"Reading: {input_path}")
    sheets = pd.read_excel(input_path, sheet_name=None, header=None)

    def get_df(name):
        if name not in sheets:
            print(f"  Warning: sheet '{name}' not found — skipping")
            return pd.DataFrame()
        df = sheets[name]
        df.columns = df.iloc[1]   # row index 1 = Excel row 2 = headers
        df = df.iloc[3:].reset_index(drop=True)  # skip title, header, desc rows
        df.columns = [str(c).strip() if not pd.isna(c) else f"col_{i}"
                      for i, c in enumerate(df.columns)]
        df = df.dropna(how="all")
        return df

    mech_df  = get_df("mechanisms")
    steps_df = get_df("access_steps")
    help_df  = get_df("help_sources")
    legal_df = get_df("legal_basis")
    fail_df  = get_df("failure_modes")
    sit_df   = get_df("citizen_situations")

    # Build mechanism dict keyed by id
    mechanisms = {}
    for _, row in mech_df.iterrows():
        mid = safe(row.get("id"))
        if not mid or str(mid).strip() == "nan":
            continue
        mechanisms[mid] = build_mechanism(row)

    print(f"  Mechanisms found: {len(mechanisms)}")

    # Attach related rows
    if not steps_df.empty:  attach_steps(mechanisms, steps_df)
    if not help_df.empty:   attach_help(mechanisms, help_df)
    if not legal_df.empty:  attach_legal(mechanisms, legal_df)
    if not fail_df.empty:   attach_failures(mechanisms, fail_df)

    # Build situations
    situations = []
    if not sit_df.empty:    attach_situations(situations, sit_df)

    # Country code from first mechanism
    first = next(iter(mechanisms.values()), {})
    country_code = first.get("country_code", "ZA")

    # Assemble final output
    output = {
        "country":          "South Africa",
        "country_code":     country_code,
        "schema_version":   "2.0.0",
        "data_quality":     "partial",
        "last_updated":     str(date.today()),
        "coverage_notes":   ("This record is being built in batches. "
                             "Batch 1 (Chapter 1) is complete. "
                             "Further batches cover Chapters 2-14."),
        "not_legal_advice": True,
        "civic_knowledge_notice": (
            "PulsivaHub provides civic knowledge, not legal advice. "
            "For advice on your specific situation, contact a qualified "
            "legal professional or a free/pro bono service: "
            "Legal Aid SA (0800 110 110), Paralegal Advice Centres, "
            "Legal Resources Centre, SERI, Section27, Black Sash."
        ),
        "mechanisms":       list(mechanisms.values()),
        "citizen_situations": situations,
    }

    with open(output_path, "w", encoding="utf-8") as f:
        json.dump(output, f, indent=2, ensure_ascii=False)

    print(f"  Access steps attached:  {sum(len(m['access_steps']) for m in mechanisms.values())}")
    print(f"  Help sources attached:  {sum(len(m['help_sources']) for m in mechanisms.values())}")
    print(f"  Legal citations:        {sum(len(m['legal_basis']) for m in mechanisms.values())}")
    print(f"  Failure modes:          {sum(len(m['when_this_fails']) for m in mechanisms.values())}")
    print(f"  Citizen situations:     {len(situations)}")
    print(f"\nOutput written: {output_path}")
    print(f"File size: {len(open(output_path).read()):,} characters")
    return output

if __name__ == "__main__":
    if len(sys.argv) < 3:
        print("Usage: python export_to_json.py <input.xlsx> <output.json>")
        sys.exit(1)
    export(sys.argv[1], sys.argv[2])
