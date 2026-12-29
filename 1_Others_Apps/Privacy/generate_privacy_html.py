import os
import re
import html
import tkinter as tk
from tkinter import filedialog, messagebox

HTML_TEMPLATE = """<!DOCTYPE html>
<html lang="tr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>{title}</title>
  <style>
    body {{
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      line-height: 1.6;
      color: #222222;
      background-color: #f8f9fa;
      margin: 0;
      padding: 20px;
    }}
    .container {{
      max-width: 760px;
      margin: 0 auto;
      background: #ffffff;
      padding: 32px;
      border-radius: 8px;
      box-shadow: 0 2px 6px rgba(0, 0, 0, 0.08);
    }}
    h1 {{
      font-size: 1.6rem;
      margin-top: 0;
      padding-bottom: 12px;
      border-bottom: 2px solid #eeeeee;
    }}
    .meta {{
      background-color: #f1f3f5;
      padding: 16px;
      border-radius: 6px;
      margin-bottom: 28px;
      font-size: 0.95rem;
    }}
    .meta p {{
      margin: 4px 0;
    }}
    h2 {{
      font-size: 1.2rem;
      margin-top: 26px;
      margin-bottom: 8px;
      color: #111111;
    }}
    p {{
      margin-top: 0;
      margin-bottom: 12px;
    }}
    .lang-en {{
      color: #555555;
      font-style: italic;
    }}
    a {{
      color: #0066cc;
      text-decoration: none;
    }}
    a:hover {{
      text-decoration: underline;
    }}
  </style>
</head>
<body>
  <div class="container">
    <h1>{title}</h1>
    
    <div class="meta">
{meta_html}
    </div>

{sections_html}
  </div>
</body>
</html>
"""

def linkify_emails(text):
    escaped = html.escape(text)
    return re.sub(
        r'([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})',
        r'<a href="mailto:\1">\1</a>',
        escaped
    )

def parse_policy_text(raw_text):
    lines = [line.rstrip() for line in raw_text.strip().splitlines()]
    
    # Extract Title (first non-empty line)
    title = "Privacy Policy"
    start_idx = 0
    for i, line in enumerate(lines):
        if line.strip() and not set(line.strip()) <= {'=', '-'}:
            title = line.strip()
            start_idx = i + 1
            break

    meta_items = []
    sections = []
    current_heading = None
    current_body_lines = []

    for line in lines[start_idx:]:
        stripped = line.strip()
        if not stripped or set(stripped) <= {'=', '-'}:
            continue

        # Detect numbered section headings (e.g., "1. Toplanan veriler / Data we collect")
        if re.match(r'^\d+\.\s+', stripped):
            if current_heading is not None:
                sections.append((current_heading, " ".join(current_body_lines)))
            current_heading = stripped
            current_body_lines = []
        # Detect metadata lines before the first numbered section
        elif current_heading is None and ':' in stripped:
            key, val = stripped.split(':', 1)
            meta_items.append((key.strip(), val.strip()))
        # Collect section body lines
        elif current_heading is not None:
            current_body_lines.append(stripped)

    if current_heading is not None:
        sections.append((current_heading, " ".join(current_body_lines)))

    # Build Metadata HTML
    meta_html_lines = []
    for key, val in meta_items:
        meta_html_lines.append(
            f'      <p><strong>{html.escape(key)}:</strong> {linkify_emails(val)}</p>'
        )
    meta_html = "\n".join(meta_html_lines)

    # Build Sections HTML (splitting Turkish / English on " / ")
    sections_html_blocks = []
    for heading, body in sections:
        parts = [p.strip() for p in body.split(' / ', 1)]
        tr_text = linkify_emails(parts[0])
        en_html = f'\n      <p class="lang-en">{linkify_emails(parts[1])}</p>' if len(parts) > 1 else ""
        
        block = (
            f'    <section>\n'
            f'      <h2>{html.escape(heading)}</h2>\n'
            f'      <p>{tr_text}</p>{en_html}\n'
            f'    </section>'
        )
        sections_html_blocks.append(block)

    sections_html = "\n\n".join(sections_html_blocks)

    return HTML_TEMPLATE.format(
        title=html.escape(title),
        meta_html=meta_html,
        sections_html=sections_html
    )

def main():
    root = tk.Tk()
    root.withdraw()

    input_files = filedialog.askopenfilenames(
        title="Select Privacy Policy .txt File(s)",
        filetypes=[("Text Files", "*.txt"), ("All Files", "*.*")]
    )
    if not input_files:
        return

    output_dir = filedialog.askdirectory(
        title="Select Destination Folder for HTML Files"
    )
    if not output_dir:
        return

    converted_count = 0
    for file_path in input_files:
        with open(file_path, "r", encoding="utf-8") as f:
            raw_text = f.read()

        html_output = parse_policy_text(raw_text)
        base_name = os.path.splitext(os.path.basename(file_path))[0]
        out_path = os.path.join(output_dir, f"{base_name}.html")

        with open(out_path, "w", encoding="utf-8") as f:
            f.write(html_output)
        converted_count += 1

    messagebox.showinfo(
        "Completed",
        f"Successfully generated {converted_count} HTML file(s) in:\n{output_dir}"
    )

if __name__ == "__main__":
    main()
