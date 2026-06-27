import zipfile
import xml.etree.ElementTree as ET
import sys

def get_docx_text(path):
    try:
        with zipfile.ZipFile(path) as docx:
            xml_content = docx.read('word/document.xml')
            root = ET.fromstring(xml_content)
            texts = []
            for elem in root.iter():
                if elem.tag.endswith('t') and elem.text:
                    texts.append(elem.text)
            return "".join(texts)
    except Exception as e:
        return f"Error reading {path}: {str(e)}"

path = r"c:\Users\arpit\Downloads\capstone\tech doc cap.docx"
text = get_docx_text(path)
safe_text = text.encode('ascii', errors='replace').decode('ascii')
print(safe_text[:2000])
