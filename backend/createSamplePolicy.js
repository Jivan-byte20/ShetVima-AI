
const PDFDocument = require("pdfkit");
const fs = require("fs");

const doc = new PDFDocument();

doc.pipe(fs.createWriteStream("sample-policy.pdf"));

doc.fontSize(22).text("SAMPLE CROP INSURANCE POLICY", {
    align: "center"
});

doc.moveDown();

doc.fontSize(12);

const details = [
    "DEMO DOCUMENT - NOT A VALID INSURANCE POLICY",
    "Policy Number: DEMO-2026-001",
    "Farmer Name: Demo Farmer",
    "Insurance Provider: Demo Insurance Company",
    "District: Latur, Maharashtra",
    "Crop: Soybean",
    "Season: Kharif 2026",
    "Sum Insured: INR 50000",
    "Coverage Start: 01 June 2026",
    "Coverage End: 30 November 2026",
    "Covered Risks: Excess rainfall, flood and drought",
    "Exclusions: Intentional damage",
    "Reporting Deadline: 72 hours after damage",
    "Required Documents: Policy receipt, crop photos and land records",
    "Claim Procedure: Report damage to the insurer and obtain a reference number."
];

details.forEach(detail => {
    doc.text(detail);
    doc.moveDown(0.5);
});

doc.end();

console.log("Sample Policy PDF Created Successfully");
