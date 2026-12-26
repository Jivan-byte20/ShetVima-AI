
function checkEligibility({
    crop,
    district,
    insured,
    policyActive
}) {
    const missing = [];

    if (!crop) missing.push("Crop name");
    if (!district) missing.push("District");
    if (typeof insured !== "boolean")
        missing.push("Insurance enrollment status");
    if (typeof policyActive !== "boolean")
        missing.push("Policy validity");

    if (missing.length > 0) {
        return {
            status: "insufficient_information",
            missing
        };
    }

    if (!insured || !policyActive) {
        return {
            status: "coverage_not_confirmed",
            message: "Verify enrollment and policy validity with the insurer."
        };
    }

    return {
        status: "preliminary_check_passed",
        crop,
        district,
        message: "Basic conditions satisfied. Official eligibility requires policy and scheme verification."
    };
}

function getClaimGuidance({ damageType }) {
    return {
        damageType,
        steps: [
            "Record the date and location of crop damage.",
            "Capture clear photos of the affected crop.",
            "Keep insurance policy details ready.",
            "Contact the insurer or official reporting channel promptly.",
            "Verify the applicable reporting deadline.",
            "Save the complaint or claim reference number."
        ],
        disclaimer: "Claim procedures depend on the applicable policy and scheme."
    };
}

function getRequiredDocuments() {
    return {
        documents: [
            "Aadhaar card",
            "Crop insurance policy or receipt",
            "Bank account details",
            "Land or cultivation records",
            "Crop damage photographs",
            "Claim application or reference number"
        ],
        message: "Indicative checklist. Confirm exact requirements with the insurer."
    };
}

module.exports = {
    checkEligibility,
    getClaimGuidance,
    getRequiredDocuments
};
