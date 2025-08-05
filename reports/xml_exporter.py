import xml.etree.ElementTree as ET
from datetime import datetime
import json

def generate_xml_report(test_result, output_path):
    root = ET.Element('TestReport')
    ET.SubElement(root, 'TestID').text = str(test_result.get('id', ''))
    ET.SubElement(root, 'RunTime').text = test_result.get('timestamp', datetime.now().isoformat())
    ET.SubElement(root, 'Verdict').text = test_result.get('status', 'unknown')
    # Sensor Data Summary
    summary = ET.SubElement(root, 'SensorDataSummary')
    summary.text = json.dumps(test_result.get('sensor_data_summary', {}))
    # Errors/Failures
    errors = ET.SubElement(root, 'Errors')
    for err in test_result.get('errors', []):
        ET.SubElement(errors, 'Error').text = str(err)
    # Write XML
    tree = ET.ElementTree(root)
    tree.write(output_path, encoding='utf-8', xml_declaration=True)
    print(f"XML report written to {output_path}")

# Example usage
if __name__ == "__main__":
    import sys
    if len(sys.argv) != 3:
        print("Usage: python xml_exporter.py <test_result.json> <output.xml>")
        sys.exit(1)
    with open(sys.argv[1], 'r') as f:
        test_result = json.load(f)
    generate_xml_report(test_result, sys.argv[2]) 