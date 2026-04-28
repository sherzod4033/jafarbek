
import os
import sys
from docx import Document
from docx.shared import Pt, Inches, Cm
from collections import Counter

def analyze_docx(file_path):
    if not os.path.exists(file_path):
        print(f"Error: File '{file_path}' not found.")
        return

    try:
        doc = Document(file_path)
    except Exception as e:
        print(f"Error opening document: {e}")
        return

    print(f"Analyzing: {os.path.basename(file_path)}")
    print("-" * 30)

    # --- Page Setup ---
    print("\n### Page Setup")
    sections = doc.sections
    for i, section in enumerate(sections):
        margin_top = section.top_margin.cm if section.top_margin else "N/A"
        margin_bottom = section.bottom_margin.cm if section.bottom_margin else "N/A"
        margin_left = section.left_margin.cm if section.left_margin else "N/A"
        margin_right = section.right_margin.cm if section.right_margin else "N/A"
        
        # Calculate approximate page size
        width = section.page_width.cm if section.page_width else 0
        height = section.page_height.cm if section.page_height else 0
        
        orientation = "Portrait"
        if width > height:
            orientation = "Landscape"
            
        print(f"- Section {i+1}:")
        print(f"  - Top Margin: {margin_top:.2f} cm")
        print(f"  - Bottom Margin: {margin_bottom:.2f} cm")
        print(f"  - Left Margin: {margin_left:.2f} cm")
        print(f"  - Right Margin: {margin_right:.2f} cm")
        print(f"  - Page Size: {width:.2f} x {height:.2f} cm")
        print(f"  - Orientation: {orientation}")


    # --- Styles ---
    # Try to infer default font from Normal style or first few paragraphs
    print("\n### Fonts & Typography")
    fonts = Counter()
    sizes = Counter()
    
    # Check styles first
    normal_style = doc.styles['Normal']
    if normal_style.font.name:
         print(f"- Default Style Font: {normal_style.font.name}")
    if normal_style.font.size:
         print(f"- Default Style Size: {normal_style.font.size.pt} pt")
         
    # Scan paragraphs for actual usage
    for p in doc.paragraphs[:50]: # Scan first 50 paragraphs
        for run in p.runs:
            if run.font.name:
                fonts[run.font.name] += 1
            elif normal_style.font.name:
                 fonts[normal_style.font.name] += 1
                 
            if run.font.size:
                sizes[run.font.size.pt] += 1
            elif normal_style.font.size:
                sizes[normal_style.font.size.pt] += 1

    if fonts:
        print(f"- Most used fonts: {fonts.most_common(3)}")
    else:
        print("- Could not detect specific fonts (likely using defaults or complex inheritance).")
        
    if sizes:
        print(f"- Most used sizes: {sizes.most_common(3)} pt")
        

    # --- Paragraph Formatting ---
    print("\n### Paragraph Formatting")
    alignments = Counter()
    line_spacings = Counter()
    first_line_indents = Counter()
    
    for p in doc.paragraphs[:50]:
        if p.text.strip():
            alignments[p.alignment] += 1
            
            # Line spacing
            if p.paragraph_format.line_spacing:
                 line_spacings[p.paragraph_format.line_spacing] += 1
            
            # Indentation
            if p.paragraph_format.first_line_indent:
                 first_line_indents[p.paragraph_format.first_line_indent.cm] += 1

    # Map alignment constants to names (approximate)
    # WD_ALIGN_PARAGRAPH.LEFT = 0, CENTER = 1, RIGHT = 2, JUSTIFY = 3
    align_map = {0: "Left", 1: "Center", 2: "Right", 3: "Justify", None: "Default (Left)"}
    
    print("- Alignment distribution:")
    for align, count in alignments.most_common():
        print(f"  - {align_map.get(align, str(align))}: {count} paragraphs")

    print("- Line Spacing distribution:")
    for spacing, count in line_spacings.most_common():
        print(f"  - {spacing}: {count} paragraphs")
        
    print("- First Line Indent (cm) distribution:")
    for indent, count in first_line_indents.most_common():
        print(f"  - {indent:.2f} cm: {count} paragraphs")

    # --- Headings Analysis ---
    print("\n### Headings Analysis")
    heading_stats = {}
    
    for p in doc.paragraphs:
        if p.style.name.startswith("Heading"):
            level = p.style.name
            if level not in heading_stats:
                heading_stats[level] = {"count": 0, "all_caps": 0, "title_case": 0}
            
            heading_stats[level]["count"] += 1
            text = p.text.strip()
            if text.isupper():
                heading_stats[level]["all_caps"] += 1
            elif text.istitle():
                heading_stats[level]["title_case"] += 1
                
    if heading_stats:
        for style, stats in heading_stats.items():
            print(f"- {style}: {stats['count']} occurrences")
            if stats["count"] > 0:
                is_all_caps = (stats["all_caps"] / stats["count"]) > 0.8
                print(f"  - All Caps: {'Yes' if is_all_caps else 'No'} ({stats['all_caps']}/{stats['count']})") 
    else:
        print("- No standard headings found.")

    # --- Image & Caption Spacing ---
    print("\n### Image & Caption Spacing")
    # Finding images and checking surrounding paragraphs
    images_found = 0
    captions_analyzed = 0
    
    for i, p in enumerate(doc.paragraphs):
        # XML search for images (inline shapes)
        if 'graphicData' in p._p.xml:
            images_found += 1
            # Check next paragraph for potential caption
            if i + 1 < len(doc.paragraphs):
                next_p = doc.paragraphs[i+1]
                if next_p.text.strip():
                    captions_analyzed += 1
                    
                    space_before = next_p.paragraph_format.space_before
                    space_after = p.paragraph_format.space_after
                    
                    sb_pt = space_before.pt if space_before else 0
                    sa_pt = space_after.pt if space_after else 0
                    
                    print(f"- Image {images_found}: Caption candidate found below: '{next_p.text[:30]}...'")
                    print(f"  - Space After Image Paragraph: {sa_pt} pt")
                    print(f"  - Space Before Caption Paragraph: {sb_pt} pt")
                    print(f"  - Total interval: {sa_pt + sb_pt} pt")

    if images_found == 0:
        print("- No images found via standard XML search.")

if __name__ == "__main__":
    file_path = "/home/sherzod/Рабочий стол/docx/Системаҳои_ошкорсозии_ҳамлаҳо_IDSIPS.docx"
    analyze_docx(file_path)
