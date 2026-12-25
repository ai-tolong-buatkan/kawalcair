pub fn build_pdf_document(
    title: &str,
    subtitle: &str,
    metadata: &[(String, String)],
    headers: &[String],
    rows: &[Vec<String>],
    footnotes: &[String],
    sha256_seal: &str,
) -> Vec<u8> {
    let mut pages_content: Vec<String> = Vec::new();
    let mut current = String::new();
    let mut y = 785i32;

    push_text(&mut current, "F2", 14, 48, y, title);
    y -= 17;
    push_text(&mut current, "F1", 9, 48, y, subtitle);
    y -= 10;
    push_line(&mut current, 48, y, 547, y);
    y -= 18;

    for (label, value) in metadata {
        let line = format!("{label}: {value}");
        for chunk in wrap_text(&line, 92) {
            push_text(&mut current, "F1", 9, 48, y, &chunk);
            y -= 13;
        }
    }

    y -= 8;
    push_line(&mut current, 48, y, 547, y);
    y -= 16;

    if !headers.is_empty() {
        let header_line = headers.join("  |  ");
        push_text(&mut current, "F3", 7, 48, y, &truncate_ascii(&header_line, 112));
        y -= 10;
        push_line(&mut current, 48, y, 547, y);
        y -= 13;
    }

    for row in rows {
        if y < 95 {
            push_footer(&mut current, pages_content.len() + 1, sha256_seal);
            pages_content.push(std::mem::take(&mut current));
            y = 785;
            push_text(&mut current, "F2", 10, 48, y, &format!("{title} (lanjutan)"));
            y -= 16;
            push_line(&mut current, 48, y, 547, y);
            y -= 14;
            if !headers.is_empty() {
                let header_line = headers.join("  |  ");
                push_text(&mut current, "F3", 7, 48, y, &truncate_ascii(&header_line, 112));
                y -= 12;
            }
        }
        let row_line = row.join("  |  ");
        push_text(&mut current, "F3", 7, 48, y, &truncate_ascii(&row_line, 114));
        y -= 12;
    }

    y -= 10;
    if y < 120 {
        push_footer(&mut current, pages_content.len() + 1, sha256_seal);
        pages_content.push(std::mem::take(&mut current));
        y = 785;
    }

    push_line(&mut current, 48, y, 547, y);
    y -= 15;
    for note in footnotes {
        for chunk in wrap_text(note, 96) {
            if y < 70 {
                push_footer(&mut current, pages_content.len() + 1, sha256_seal);
                pages_content.push(std::mem::take(&mut current));
                y = 785;
            }
            push_text(&mut current, "F1", 8, 48, y, &chunk);
            y -= 12;
        }
    }

    push_footer(&mut current, pages_content.len() + 1, sha256_seal);
    pages_content.push(current);

    assemble_pdf(&pages_content)
}

fn push_footer(buf: &mut String, page_no: usize, sha256_seal: &str) {
    push_line(buf, 48, 52, 547, 52);
    push_text(
        buf,
        "F1",
        7,
        48,
        40,
        &format!("Nusawache HITL Verified | Hal. {page_no} | SHA-256: {sha256_seal}"),
    );
}

fn push_text(buf: &mut String, font: &str, size: i32, x: i32, y: i32, text: &str) {
    let escaped = escape_pdf_string(text);
    buf.push_str(&format!("BT /{font} {size} Tf {x} {y} Td ({escaped}) Tj ET\n"));
}

fn push_line(buf: &mut String, x1: i32, y1: i32, x2: i32, y2: i32) {
    buf.push_str(&format!("0.5 w {x1} {y1} m {x2} {y2} l S\n"));
}

fn sanitize_ascii(text: &str) -> String {
    text.chars()
        .map(|c| match c {
            '·' | '•' => '-',
            '–' | '—' => '-',
            '‘' | '’' => '\'',
            '“' | '”' => '"',
            '≤' => '<',
            '≥' => '>',
            '→' => '>',
            c if c.is_ascii() && (c >= ' ' || c == '\t') => c,
            _ => ' ',
        })
        .collect()
}

fn escape_pdf_string(text: &str) -> String {
    sanitize_ascii(text)
        .replace('\\', "\\\\")
        .replace('(', "\\(")
        .replace(')', "\\)")
}

fn truncate_ascii(text: &str, max_len: usize) -> String {
    let clean = sanitize_ascii(text);
    if clean.len() <= max_len {
        clean
    } else {
        format!("{}...", &clean[..max_len.saturating_sub(3)])
    }
}

fn wrap_text(text: &str, max_chars: usize) -> Vec<String> {
    let clean = sanitize_ascii(text);
    let mut lines = Vec::new();
    let mut line = String::new();
    for word in clean.split_whitespace() {
        if line.is_empty() {
            line.push_str(word);
        } else if line.len() + 1 + word.len() <= max_chars {
            line.push(' ');
            line.push_str(word);
        } else {
            lines.push(std::mem::take(&mut line));
            line.push_str(word);
        }
    }
    if !line.is_empty() {
        lines.push(line);
    }
    lines
}

fn assemble_pdf(page_streams: &[String]) -> Vec<u8> {
    // Object layout:
    // 1: Catalog, 2: Pages, 3: Helvetica, 4: Helvetica-Bold, 5: Courier
    // Then pairs per page: (page_obj_id, content_obj_id)
    let page_count = page_streams.len();
    let mut objects: Vec<String> = Vec::with_capacity(5 + page_count * 2);

    let mut kids = Vec::with_capacity(page_count);
    for i in 0..page_count {
        kids.push(format!("{} 0 R", 6 + i * 2));
    }

    objects.push("<< /Type /Catalog /Pages 2 0 R >>".into());
    objects.push(format!(
        "<< /Type /Pages /Kids [{}] /Count {} >>",
        kids.join(" "),
        page_count
    ));
    objects.push("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>".into());
    objects.push("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>".into());
    objects.push("<< /Type /Font /Subtype /Type1 /BaseFont /Courier >>".into());

    for (i, stream) in page_streams.iter().enumerate() {
        let content_id = 7 + i * 2;
        objects.push(format!(
            "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R /F3 5 0 R >> >> /Contents {content_id} 0 R >>"
        ));
        objects.push(format!(
            "<< /Length {} >>\nstream\n{}endstream",
            stream.len(),
            stream
        ));
    }

    let mut out = Vec::new();
    out.extend_from_slice(b"%PDF-1.4\n");

    let mut offsets = vec![0usize];
    for (idx, body) in objects.iter().enumerate() {
        offsets.push(out.len());
        let obj = format!("{} 0 obj\n{body}\nendobj\n", idx + 1);
        out.extend_from_slice(obj.as_bytes());
    }

    let xref_offset = out.len();
    out.extend_from_slice(format!("xref\n0 {}\n", objects.len() + 1).as_bytes());
    out.extend_from_slice(b"0000000000 65535 f \n");
    for offset in offsets.iter().skip(1) {
        out.extend_from_slice(format!("{offset:010} 00000 n \n").as_bytes());
    }

    out.extend_from_slice(
        format!(
            "trailer\n<< /Size {} /Root 1 0 R >>\nstartxref\n{xref_offset}\n%%EOF\n",
            objects.len() + 1
        )
        .as_bytes(),
    );

    out
}
