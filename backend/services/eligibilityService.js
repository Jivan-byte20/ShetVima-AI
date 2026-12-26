
function assessEligibility(details) {
    const {
        mode,
        crop,
        district,
        taluka,
        season,
        year,
        farmerType,
        area,
        insured,
        policyActive,
        damageType
    } = details;

    const checks = [];

    const addCheck = (id, status) => {
        checks.push({ id, status });
    };

    addCheck(
        "crop_details",
        crop && district && taluka
            ? "provided"
            : "missing"
    );

    addCheck(
        "season_details",
        season && year
            ? "provided"
            : "missing"
    );

    addCheck(
        "farmer_details",
        farmerType && Number(area) > 0
            ? "provided"
            : "missing"
    );

    addCheck("notified_crop", "verification_required");
    addCheck("notified_area", "verification_required");

    if (mode === "enrollment") {
        addCheck(
            "farmer_category_eligibility",
            ["Landowner", "Tenant Farmer", "Sharecropper"].includes(farmerType)
                ? "preliminary_pass"
                : "verification_required"
        );

        addCheck(
            "enrollment_deadline",
            "verification_required"
        );

        addCheck(
            "land_and_crop_records",
            "verification_required"
        );
    }

    if (mode === "claim") {
        addCheck(
            "insurance_registration",
            insured === true
                ? "self_reported"
                : insured === false
                    ? "not_confirmed"
                    : "missing"
        );

        addCheck(
            "active_policy",
            policyActive === true
                ? "self_reported"
                : policyActive === false
                    ? "not_confirmed"
                    : "missing"
        );

        addCheck(
            "damage_details",
            damageType ? "provided" : "missing"
        );

        addCheck(
            "covered_damage",
            "verification_required"
        );

        addCheck(
            "claim_reporting_deadline",
            "verification_required"
        );

        addCheck(
            "loss_assessment",
            "verification_required"
        );
    }

    const summary = {
        total: checks.length,
        provided: checks.filter(
            (item) => (item.status === "provided" || item.status === "preliminary_pass")
        ).length,
        selfReported: checks.filter(
            (item) => item.status === "self_reported"
        ).length,
        missing: checks.filter(
            (item) => item.status === "missing"
        ).length,
        notConfirmed: checks.filter(
            (item) => item.status === "not_confirmed"
        ).length,
        verificationRequired: checks.filter(
            (item) => item.status === "verification_required"
        ).length
    };

    let status = "official_verification_required";

    if (summary.notConfirmed > 0) {
        status = "coverage_not_confirmed";
    } else if (summary.missing > 0) {
        status = "insufficient_information";
    }

    return {
        mode,
        status,
        checks,
        summary,
        assessmentType: "preliminary",
        officialEligibility: "not_determined"
    };
}

module.exports = { assessEligibility };
