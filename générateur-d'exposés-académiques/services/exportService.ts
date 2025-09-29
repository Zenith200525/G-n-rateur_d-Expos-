import { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, Footer, PageNumber, SectionType, TableOfContents, UnderlineType } from 'docx';
import { jsPDF } from 'jspdf';
import saveAs from 'file-saver';

const FONT_FAMILY = 'Times New Roman';
const FONT_SIZE = 12; // in points
const MARGIN_CM = 2.54; // 1 inch
const LINE_SPACING_RATIO = 1.5;

// Helper to convert cm to 'twips' for docx (1 cm = 567 twips)
const cmToTwips = (cm: number) => Math.round(cm * 567);

// Helper to sanitize filename
const sanitizeFilename = (name: string) => name.toLowerCase().replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, '-').substring(0, 50) || 'document';

const SPECIAL_UNDERLINED_TITLES = ["Table des matières", "Introduction", "Conclusion", "Bibliographie"];
const CENTERED_TITLES = ["Introduction", "Conclusion", "Bibliographie"];

// --- DOCX EXPORT ---
export const exportToDocx = async (markdown: string, topic: string) => {
    
    const createStyledParagraph = (text: string) => new Paragraph({
        children: [new TextRun({ text, font: FONT_FAMILY, size: FONT_SIZE * 2 })],
        alignment: AlignmentType.LEFT,
        spacing: { after: 120, line: Math.round(240 * LINE_SPACING_RATIO) },
    });

    const doc = new Document({
        // FIX: The heading styles were defined incorrectly. They should be in a 'paragraphStyles' array to fix the type error.
        styles: {
            default: {
                document: { run: { font: FONT_FAMILY, size: FONT_SIZE * 2 } },
                // FIX: The 'paragraph' property is not a valid key in IDefaultStylesOptions.
                // It was removed to resolve the typing error. The 'document' default above is sufficient.
            },
            paragraphStyles: [
                {
                    id: "Heading1",
                    name: "Heading 1",
                    basedOn: "Normal",
                    next: "Normal",
                    quickFormat: true,
                    run: { font: FONT_FAMILY, size: 32, bold: true, underline: { type: UnderlineType.SINGLE } },
                },
                {
                    id: "Heading2",
                    name: "Heading 2",
                    basedOn: "Normal",
                    next: "Normal",
                    quickFormat: true,
                    run: { font: FONT_FAMILY, size: 28, bold: true },
                },
                {
                    id: "Heading3",
                    name: "Heading 3",
                    basedOn: "Normal",
                    next: "Normal",
                    quickFormat: true,
                    run: { font: FONT_FAMILY, size: 24, bold: true },
                },
            ]
        },
        sections: [
            {
                properties: {
                    type: SectionType.NEXT_PAGE,
                    page: {
                        margin: {
                            top: cmToTwips(MARGIN_CM), right: cmToTwips(MARGIN_CM), bottom: cmToTwips(MARGIN_CM), left: cmToTwips(MARGIN_CM),
                        },
                        pageNumbers: { start: 1 },
                    },
                },
                footers: {
                    default: new Footer({
                        children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ children: [PageNumber.CURRENT], font: FONT_FAMILY, size: FONT_SIZE * 2 })] })],
                    }),
                },
                children: [
                    new Paragraph({ text: "Table des matières", heading: HeadingLevel.HEADING_1, alignment: AlignmentType.CENTER, spacing: { after: 300 } }),
                    new TableOfContents("Table des matières", { hyperlink: true, headingStyleRange: "2-3" }),
                    new Paragraph({ pageBreakBefore: true }), // Start content on a new page after TOC
                    ...markdown.split('\n').filter(line => line.trim() !== '').flatMap(line => {
                         if (line.trim() === '---PAGE BREAK---') {
                            return new Paragraph({ pageBreakBefore: true });
                        }
                        
                        const text = line.replace(/^#+\s*/, '').trim();
                        const isSpecialTitle = SPECIAL_UNDERLINED_TITLES.slice(1).includes(text);
                        const isCentered = CENTERED_TITLES.includes(text);

                        if (line.startsWith('###')) {
                            return new Paragraph({ text, heading: HeadingLevel.HEADING_3, spacing: { before: 240, after: 120 } });
                        }
                        if (line.startsWith('##')) {
                             return new Paragraph({ 
                                heading: HeadingLevel.HEADING_2, 
                                spacing: { before: 480, after: 240 },
                                alignment: isCentered ? AlignmentType.CENTER : AlignmentType.LEFT,
                                children: [new TextRun({ text, bold: true, size: 28, underline: isSpecialTitle ? {type: UnderlineType.SINGLE} : undefined })]
                             });
                        }
                        return createStyledParagraph(line);
                    }),
                ],
            },
        ]
    });

    const blob = await Packer.toBlob(doc);
    saveAs(blob, `${sanitizeFilename(topic)}.docx`);
};

// --- PDF EXPORT ---
export const exportToPdf = (markdown: string, topic: string) => {
    const doc = new jsPDF({ orientation: 'p', unit: 'pt', format: 'a4' });
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const marginPt = MARGIN_CM * 28.35; // ~72pt for 1 inch
    const contentWidth = pageWidth - 2 * marginPt;

    const markdownLines = markdown.split('\n').filter(line => line.trim() !== '');

    // --- Pass 1: Simulate rendering to build TOC ---
    const tocEntries: { title: string; level: number; page: number }[] = [];
    let simY = marginPt;
    let simPage = 2; // TOC page 1, content starts on page 2
    
    // Start content simulation on page 2
    for (const line of markdownLines) {
        if (line.trim() === '---PAGE BREAK---') {
            simPage++;
            simY = marginPt;
            continue;
        }

        let isHeader = false, level = 0, text = line, fontSize = FONT_SIZE, spacingAfter = 5, lineHeight = LINE_SPACING_RATIO, fontStyle: 'normal' | 'bold' = 'normal';
        
        if (line.startsWith('##')) {
            isHeader = true; level = 2; text = line.substring(3).trim(); fontSize = 14; spacingAfter = 15; lineHeight = 1.2; fontStyle = 'bold';
        } else if (line.startsWith('###')) {
            isHeader = true; level = 3; text = line.substring(4).trim(); fontSize = 12; spacingAfter = 10; lineHeight = 1.2; fontStyle = 'bold';
        }

        doc.setFontSize(fontSize);
        doc.setFont(FONT_FAMILY, fontStyle);
        
        const lines = doc.splitTextToSize(text, contentWidth);
        const textHeight = (lines.length * fontSize * lineHeight) + spacingAfter;
        
        if (simY + textHeight > pageHeight - marginPt) {
            simPage++;
            simY = marginPt;
        }
        
        if (isHeader) {
            tocEntries.push({ title: text, level, page: simPage });
        }
        
        simY += textHeight;
    }

    // --- Pass 2: Actual rendering ---
    let y = marginPt;

    // 1. Render Table of Contents
    const tocTitle = "Table des matières";
    doc.setFontSize(16);
    doc.setFont(FONT_FAMILY, 'bold');
    const tocTitleWidth = doc.getTextWidth(tocTitle);
    doc.text(tocTitle, pageWidth / 2, y, { align: 'center' });
    doc.setLineWidth(0.5);
    doc.line((pageWidth - tocTitleWidth) / 2, y + 2, (pageWidth + tocTitleWidth) / 2, y + 2);
    y += 16 * 1.2 + 20;

    const tocLineHeight = FONT_SIZE * 1.5;
    doc.setFontSize(FONT_SIZE);
    doc.setFont(FONT_FAMILY, 'normal');

    tocEntries.forEach(entry => {
        if (y + tocLineHeight > pageHeight - marginPt) {
            doc.addPage();
            y = marginPt;
        }
        
        const indent = entry.level === 3 ? 20 : 0;
        const pageNumStr = entry.page.toString();
        
        const availableWidth = contentWidth - indent;
        const pageNumWidth = doc.getTextWidth(pageNumStr);
        const titleMaxWidth = availableWidth - pageNumWidth - 15; 
        
        const titleLines = doc.splitTextToSize(entry.title, titleMaxWidth);
        
        for (let i = 0; i < titleLines.length; i++) {
             if (y + tocLineHeight > pageHeight - marginPt) {
                doc.addPage(); y = marginPt;
            }
            
            const line = titleLines[i];
            doc.text(line, marginPt + indent, y);

            // Add dots and page number only on the last line of a title entry
            if (i === titleLines.length - 1) {
                const lastLineWidth = doc.getTextWidth(line);
                const dotStartX = marginPt + indent + lastLineWidth + 5;
                const pageNumStartX = pageWidth - marginPt - pageNumWidth;
                
                if (pageNumStartX > dotStartX) {
                    const dotsWidth = pageNumStartX - dotStartX;
                    const dotWidth = doc.getTextWidth('.');
                    const dotCount = Math.max(0, Math.floor(dotsWidth / dotWidth));
                    const dots = '.'.repeat(dotCount);
                    doc.text(dots, dotStartX, y);
                }
                
                doc.text(pageNumStr, pageWidth - marginPt, y, { align: 'right' });
            }
            y += tocLineHeight;
        }
    });

    // 2. Render content
    doc.addPage();
    y = marginPt;
    
    for (const line of markdownLines) {
        if (line.trim() === '---PAGE BREAK---') {
            doc.addPage();
            y = marginPt;
            continue;
        }

        let text = line, fontSize = FONT_SIZE, spacingAfter = 5, lineHeight = LINE_SPACING_RATIO, fontStyle: 'normal' | 'bold' = 'normal';

        if (line.startsWith('##')) {
            text = line.substring(3).trim(); fontSize = 14; spacingAfter = 15; lineHeight = 1.2; fontStyle = 'bold';
        } else if (line.startsWith('###')) {
            text = line.substring(4).trim(); fontSize = 12; spacingAfter = 10; lineHeight = 1.2; fontStyle = 'bold';
        }
        
        doc.setFontSize(fontSize);
        doc.setFont(FONT_FAMILY, fontStyle);
        const lines = doc.splitTextToSize(text, contentWidth);
        const textHeight = lines.length * fontSize * lineHeight;
        
        if (y + textHeight > pageHeight - marginPt && y > marginPt) { // prevent page break for content that fits on empty page
            doc.addPage(); 
            y = marginPt;
        }

        const isCentered = CENTERED_TITLES.includes(text);
        const xPos = isCentered ? pageWidth / 2 : marginPt;
        const align = isCentered ? 'center' : 'left';
        
        doc.text(lines, xPos, y, { lineHeightFactor: lineHeight, align: align });

        if (SPECIAL_UNDERLINED_TITLES.includes(text)) {
            const textWidth = doc.getTextWidth(text);
            const lineStartX = isCentered ? (pageWidth - textWidth) / 2 : marginPt;
            doc.setLineWidth(0.5);
            doc.line(lineStartX, y + 2, lineStartX + textWidth, y + 2);
        }

        y += textHeight + spacingAfter;
    }

    // 3. Add Page Numbers
    // FIX: The correct method to get page count is on the `doc` object directly, not `doc.internal`.
    const totalPages = doc.getNumberOfPages();
    for (let i = 1; i <= totalPages; i++) {
        doc.setPage(i);
        doc.setFontSize(10);
        doc.setFont(FONT_FAMILY, 'normal');
        doc.text(`${i}`, pageWidth / 2, pageHeight - (marginPt / 2), { align: 'center' });
    }
    
    doc.save(`${sanitizeFilename(topic)}.pdf`);
};