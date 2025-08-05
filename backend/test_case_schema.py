import json
import sys
from jsonschema import validate, ValidationError

# JSON Schema for a test case
test_case_schema = {
    "type": "object",
    "properties": {
        "name": {"type": "string"},
        "description": {"type": "string"},
        "scene_usd_path": {"type": "string"},
        "sensor_config": {"type": "object"},
        "expected_outcome": {"type": "object"}
    },
    "required": ["name", "description", "scene_usd_path", "sensor_config", "expected_outcome"]
}

def validate_test_case(json_path):
    with open(json_path, 'r') as f:
        data = json.load(f)
    try:
        validate(instance=data, schema=test_case_schema)
        print(f"{json_path} is valid.")
    except ValidationError as e:
        print(f"Validation error in {json_path}: {e.message}")
        sys.exit(1)

if __name__ == "__main__":
    if len(sys.argv) != 2:
        print("Usage: python test_case_schema.py <test_case.json>")
        sys.exit(1)
    validate_test_case(sys.argv[1]) 