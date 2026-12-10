/* Drug plan reference for pharmacy billing.
   Every detail below was checked against the source listed with it on the date in `checked`.
   Plans marked verified:false have no checked details yet: only the name is shown. */
(() => {
  const CHECKED = "2026-12-10";

  // Sources, cited by key from each plan.
  const SOURCES = {
    telusManual: {title: "TELUS Health pharmacy manual (Assure claims)", url: "https://page.telushealth.com/hubfs/rs/655-URY-133/images/supportdoc_pharmacy-manual.pdf"},
    telusPshcp: {title: "TELUS Health: PSHCP provider information", url: "https://www.telus.com/en/health/health-professionals/pharmacies/pshcp-provider-information"},
    pshcpBulletin8: {title: "PSHCP provider bulletin #8 (July 4, 2023)", url: "https://page.telushealth.com/rs/655-URY-133/images/PSHCP Provider Bulletin 8-July 4 2023-EN.pdf"},
    escManual: {title: "Express Scripts Canada Pharmacy Provider Manual, version 8.1", url: "https://www.express-scripts.ca/sites/default/files/2026-02/Pharmacy%20Provider%20Manual.pdf"},
    escProvider: {title: "Express Scripts Canada provider services", url: "https://express-scripts.ca/node/810"},
    escClients: {title: "Express Scripts Canada client list", url: "https://express-scripts.ca/about-us/client-list"},
    gsManual: {title: "Green Shield Canada Pharmacy Claims Manual (March 2020)", url: "https://providerconnect.ca/Carriers/GreenShield/Pharmacy/PharmacyManuals/en_CA/PharmacyClaimsManualEN.pdf"},
    claimSecure: {title: "ClaimSecure: Contact us", url: "https://www.claimsecure.com/?p=40"},
    medavieGuide: {title: "Medavie Blue Cross Pharmacy Provider Guide (version 09/2016)", url: "https://docs.medaviebc.ca/providers/guides_info/Pharmacy-Guide-2.pdf"},
    medaviePayments: {title: "Medavie Blue Cross pharmacy e-payment notice", url: "http://pub.medavie.bluecross.ca/pub/0001/PublicDocuments/Pharmacy%20e_Payment%20Summary_FINAL%20NOTICE_%20EN.pdf"},
    medavieFederal: {title: "Medavie Blue Cross: federal program providers", url: "https://www.medaviebc.ca/en/health-professionals/federal-administered-program-providers"},
    vacProviders: {title: "Veterans Affairs Canada: information for healthcare service providers", url: "https://veterans.gc.ca/en/health-support/information-for-healthcare-service-providers"},
    abcFederal: {title: "Alberta Blue Cross notice: federal programs move to Medavie (BIN 610047)", url: "https://www.ab.bluecross.ca/pdfs/pharmacy-fed-medavie-dec2014.pdf"},
    ifhpHandbook: {title: "IFHP In-Canada provider handbook (May 1, 2026)", url: "https://s3.ca-central-1.amazonaws.com/ircc-resources/help-centre-docs/In-Canada-Provider-Handbook.pdf"},
    ifhpHelp: {title: "Medavie IFHP help centre", url: "https://ifhp.medaviebc.ca/en/help-centre"},
    nsGuide: {title: "Nova Scotia Pharmacy Guide (June 2026)", url: "https://novascotia.ca/dhw/pharmacare/documents/Pharmacy-Guide.pdf"},
    nsContact: {title: "Nova Scotia Pharmacare: contact information", url: "https://novascotia.ca/dhw/pharmacare/contact.asp"},
    nsSeniors: {title: "Nova Scotia Seniors' Pharmacare booklet", url: "https://novascotia.ca/dhw/pharmacare/documents/seniors_pharmacare/Seniors-Pharmacare-Information-Booklet.pdf"},
    nbClaims: {title: "New Brunswick Drug Plans: claim submissions", url: "https://www.gnb.ca/en/topic/health-wellness/nb-drug-plans/claim-submissions.html"},
    nihbContact: {title: "Contact the NIHB program", url: "https://canada.ca/en/health-canada/corporate/contact-us/non-insured-health-benefits.html"},
    nihbUpdate: {title: "NIHB program update (Express Scripts Canada NIHB website)", url: "https://waha.ca/wp-content/uploads/2020/07/NIHB-ProgramUpdate-July2-004.pdf"},
    abcBenefact: {title: "Alberta Blue Cross Pharmacy Benefact 1231 (January 2025)", url: "https://ab.bluecross.ca/pdfs/pharmacy-benefacts/pharmacy-benefact-1231.pdf"},
    abcBenefact1232: {title: "Alberta Blue Cross Pharmacy Benefact 1232", url: "https://www.ab.bluecross.ca/pdfs/pharmacy-benefacts/pharmacy-benefact-1232.pdf"},
    abcContact: {title: "Alberta Blue Cross: pharmacy provider website", url: "https://ab.bluecross.ca/providers/pharmacy-secure-online-site.php"},
    skbcProviders: {title: "Saskatchewan Blue Cross: submitting claims for patients", url: "https://www.sk.bluecross.ca/?p=321"},
    skbcQuickRef: {title: "Saskatchewan Blue Cross pharmacy quick reference card (2025)", url: "https://sk.bluecross.ca/uploads/2025/03/Quick-Reference-Guide_Pharmacy-Providers.pdf"},
    abcNational: {title: "Alberta Blue Cross: processing claims for national Blue Cross members", url: "https://www.ab.bluecross.ca/pdfs/pharmacy-benefacts/processing-claims-national-bx-members.pdf"},
    pbcProviders: {title: "Pacific Blue Cross: My PBC Benefits provider resources", url: "https://pac.bluecross.ca/clients/my-pbc-benefits-service-providers/"},
    nexgen: {title: "Beneplan help: pharmacy carrier code for Co-operators / NexgenRx", url: "https://intercom.help/beneplanfaq/claims/pharmacists-what-is-the-pharmacy-carrier-code-for-co-operators-or-nexgenrx"},
    stiRelease: {title: "STI news release: patient assistance program solution", url: "https://www.newswire.ca/news-releases/sti-launches-solution-for-patient-assistance-program-providers-545811252.html"},
    cdhaCarriers: {title: "CDHA e-claims carrier list (February 2024)", url: "https://files.cdha.ca/Profession/IP/E-Claims_Support_EN_Feb24.pdf"},
    wcbNsMessages: {title: "WCB Nova Scotia: Medavie adjudication messages to pharmacies", url: "https://www.wcb.ns.ca/Portals/wcb/Codes%20and%20Msgs%20WCB%20NS%20Drug%20Formulary%20Enhancements%20FINAL.pdf"},
    sunLifeMove: {title: "Sun Life: pharmacy benefits manager transition to Express Scripts Canada", url: "https://www.sunlife.ca/content/dam/sunlife/regional/canada/documents/gb/pbm-transition-faq-Jan-2023-clean.pdf"},
    sunLifeMckesson: {title: "McKesson pharmacy system help: Sun Life transition to Express Scripts", url: "https://portal.mckesson.ca/static/PTS/Rx/Content/Prescription Information/Third Party Claims/Sun Life.htm"},
    pshcpBulletin5: {title: "PSHCP provider bulletin #5 (June 2, 2023)", url: "https://page.telushealth.com/rs/655-URY-133/images/PSHCP Provider Bulletin 5-June 2 2023-EN.pdf"},
    nbApplication: {title: "NB Drug Plans participating provider application", url: "https://www2.gnb.ca/content/dam/gnb/Departments/h-s/pdf/en/NBDrugPlan/Participating_Provider_Application.pdf"},
    ifhpIrcc: {title: "IRCC: Interim Federal Health Program for health professionals", url: "https://www.canada.ca/en/immigration-refugees-citizenship/services/refugees/help-within-canada/health-care/professionals.html"},
    fapPoc10: {title: "Medavie: VAC/CAF/RCMP Program of Choice 10 – Prescription drugs", url: "https://pub.medavie.bluecross.ca/pub/0001/PublicDocuments/FAP-021%20POC%2010.pdf"},
    gsFaq: {title: "GreenShield: FAQs for plan sponsors", url: "https://greenshield.ca/en-ca/faqs-for-plan-sponsors"},
    medavieHistory: {title: "Benefits and Pensions Monitor: Medavie Blue Cross history", url: "https://www.benefitsandpensionsmonitor.com/companies/medavie-blue-cross/393390"},
    abcName: {title: "Note on Atlantic Blue Cross Care becoming Medavie (2005)", url: "https://ruk.ca/node/15861"},
    beneva: {title: "Beneva: La Capitale and SSQ Insurance join forces", url: "https://www.beneva.ca/en/help/joining-forces"},
    wsib: {title: "WSIB: information for pharmacists", url: "https://www.wsib.ca/en/information-pharmacists-and-about-pharmacies"},
    worksafebcRx: {title: "WorkSafeBC: Prescription Drug Services contact", url: "https://WorkSafeBC.com/en/contact-us/departments-and-services/prescription-drug-services"},
    worksafebcPharm: {title: "WorkSafeBC: pharmacies – reports and invoices", url: "https://www.worksafebc.com/en/health-care-providers/provider-types/pharmacies-pharmacists/reports-invoices"}
  };

  // Rejection guides shared by every plan on the same network.
  const REJECTIONS = {
    telus: {
      source: "telusManual",
      items: [
        ["DIN not covered", "The drug isn't a benefit on this plan.", "The patient pays, or asks the prescriber about a covered alternative."],
        ["Card not effective / Card terminated", "Coverage hasn't started or has ended.", "The patient contacts their plan administrator and pays for now."],
        ["Cardholder has single coverage only", "No dependants are registered.", "The cardholder registers the dependant with the plan."],
        ["Overage dependent not registered", "A child past the age limit isn't registered as an overage dependant.", "The cardholder registers them with the plan."],
        ["Cardholder information is incorrect", "Relationship code or date of birth doesn't match.", "Check the relationship code and date of birth; call the support centre if it persists."],
        ["Prior auth required", "The plan needs a prior authorization form.", "Patient and prescriber complete the insurer's form."],
        ["KK – Not eligible for COB", "The group opted out of electronic coordination.", "The patient submits the balance on paper."]
      ]
    },
    esc: {
      source: "escManual",
      items: [
        ["LH", "Prior authorization required; Express Scripts Canada assesses it.", "Patient and prescriber complete the ESC prior authorization form."],
        ["DX", "Prior authorization required; the plan sponsor assesses it.", "The patient contacts the sponsor for the form."],
        ["C6 – Patient has other coverage", "Another plan pays first.", "Bill the first payer, then send the balance here with DB."],
        ["C4 / CJ", "The first payer's coverage has ended.", "Don't use DA/DB. Update the card details, or the patient claims manually."],
        ["DM – Days supply exceeds plan limit", "Days' supply is over the plan maximum.", "Lower the days' supply to the limit."],
        ["KX", "Patient is now eligible for a maintenance supply.", "Information only."],
        ["D8, LC, QR, DJ", "Plan cut-back or pricing adjustment.", "Charge only the non-insured portion; call if unsure."]
      ]
    },
    medavie: {
      source: "medavieGuide",
      items: [
        ["C6 – Patient has other coverage", "Another plan pays first.", "Bill the first payer, then resubmit here with its payment in Previously Paid."],
        ["SD", "More than a one-month supply.", "Reduce to 35 days or less."],
        ["KN", "3-month supply limit exceeded.", "Reduce to 90–100 days."],
        ["KX", "Patient now eligible for a maintenance supply.", "Days' supply can go up to 90–100."],
        ["DO", "Future refills need Special Authorization.", "One initial fill of up to 30 days; tell the patient to apply."],
        ["CP", "Special Authorization is required.", "Patient submits the form; if filled before approval, they pay and claim the receipt."],
        ["QR", "Maximum allowable cost paid.", "The patient pays the difference for a costlier product."]
      ]
    },
    greenshield: {
      source: "gsManual",
      items: [
        ["D9 – Call adjudicator", "Five denied or pending claims for the same patient and DIN on one day.", "Call the Contact Centre before trying again."],
        ["D7 – Fill too soon", "Refill is early.", "Override with MK (emergency), MN (dose change) or MV (vacation) when it applies."],
        ["OF – Initial days supply", "First fill is too long.", "Reduce to 30 days or less, or use NH if the patient is already established."],
        ["OC – Quantity reduction required", "Quantity is over the limit.", "Reduce it, or use NF if it can't be reduced."],
        ["DX – Drug must be authorized", "Needs a drug authorization.", "Submit the authorization form from providerConnect."],
        ["D1 – DIN/PIN not a benefit", "Excluded by the plan's formulary.", "The patient pays."]
      ]
    }
  };

  const plans = [
    // ---------- Networks / adjudicators ----------
    {
      id: "telus", name: "TELUS Health (Assure claims)", aliases: ["Assure Health", "Assure", "Telus", "AdjudiCare"],
      kind: "network", region: "National", verified: true,
      summary: "Processes pay-direct drug claims for many insurers, each with its own carrier ID.",
      phones: [{label: "Pharmacy support centre (pharmacies only)", number: "1-800-668-1608", hours: "Mon–Fri 8 am–midnight ET · Sat–Sun 9 am–8 pm ET · holidays 12–8 pm ET"}],
      carriers: [["11", "Canada Life"], ["12", "PSHCP"], ["22", "Chambers Plan / CINUP / Johnston Group"], ["23", "UV Insurance"], ["29", "Equitable"], ["34", "AdjudiCare (e.g. Pacific Blue Cross My PBC Benefits)"], ["35, 72", "Group Financier AGA"], ["44", "Maximum Benefit / First Canadian / Johnston Group"], ["51", "Desjardins"], ["62", "Beneva"], ["80", "eSampling"]],
      card: "telus",
      ids: [
        ["Card number", "Up to 20 digits: 2-digit carrier, 6-digit group, 10-digit certificate, 2-digit issue. Enter each part as printed."],
        ["No issue number", "AdjudiCare and Desjardins cards have no issue number."],
        ["Relationship", "01 cardholder · 02 spouse · 03 child · 04 overage student · 05 overage disabled (CPhA3: 0–4). The right code with the wrong birth date still rejects."]
      ],
      notes: [
        {type: "tip", text: "Send the balance to a second private plan with intervention code DB."},
        {type: "tip", text: "With a deferred-payment first plan, coordination can't be done online: the patient claims the rest on paper."}
      ],
      rejections: "telus",
      links: [{label: "Pharmacy manual", url: "https://page.telushealth.com/hubfs/rs/655-URY-133/images/supportdoc_pharmacy-manual.pdf"}, {label: "Prior authorization forms", url: "https://www.telushealth.co/prior-authorization-forms/"}],
      sources: ["telusManual"]
    },
    {
      id: "esc", name: "Express Scripts Canada", aliases: ["ESC", "ESI Canada", "Express Scripts"],
      kind: "network", region: "National", verified: true,
      summary: "Processes drug claims for many insurers, each with its own carrier ID.",
      phones: [{label: "Pharmacy provider call centre (have your provider number ready)", number: "1-800-563-3274", hours: "Mon–Fri 6:30 am–midnight ET · weekends and holidays 8 am–midnight ET"}],
      carriers: [["02", "Manulife"], ["07", "Manion"], ["11, 73", "iA Financial Group"], ["15", "NIHB (separate rules)"], ["16", "Sun Life"], ["32", "STI Technologies"], ["37", "Cowan"], ["40", "RWAM"], ["43", "Manulife Affinity Markets"], ["49, 50", "GMS"], ["53", "GPM"], ["55", "belairdirect"], ["90", "Empire Life"]],
      card: "esc",
      ids: [["Every number", "Group, carrier and member ID must have the same number of digits as the card, keeping leading and trailing zeros."]],
      notes: [
        {type: "critical", text: "Bill the province first when the patient is eligible for provincial coverage, unless the province says otherwise."},
        {type: "tip", text: "Second payer: DA after a provincial plan, DB after a private plan (DB if both). Fill in Previously Paid even when it's $0.00."}
      ],
      rejections: "esc",
      links: [{label: "Provider website", url: "https://provider.express-scripts.ca"}, {label: "Pharmacy provider manual", url: "https://www.express-scripts.ca/sites/default/files/2026-02/Pharmacy%20Provider%20Manual.pdf"}],
      sources: ["escManual", "escProvider"]
    },
    {
      id: "medavie", name: "Medavie Blue Cross", aliases: ["Medavie", "Blue Cross Atlantic"],
      kind: "insurer", region: "Atlantic, Ontario, Quebec", verified: true,
      summary: "Medavie's own group plans. Medavie also runs NS Pharmacare, NB Drug Plans and the federal programs (each has its own card here).",
      phones: [
        {label: "Customer information centre – Atlantic", number: "1-800-667-4511", hours: "Mon–Fri 8 am–8 pm local time"},
        {label: "Customer information centre – Ontario", number: "1-800-355-9133"},
        {label: "Customer information centre – Quebec", number: "1-888-588-1212"}
      ],
      carriers: [["BIN 610047", "Medavie Blue Cross"]],
      card: "medavie",
      ids: [
        ["ID number", "11 digits per person. The last two digits are the participant number."],
        ["Relationship", "C cardholder · S spouse · D dependant, matching the last two digits."]
      ],
      notes: [
        {type: "tip", text: "Children are covered first under the parent whose birthday comes earlier in the year."},
        {type: "tip", text: "When another plan pays first, put its payment in Previously Paid. If it paid $0, use DA (provincial) or DB (other plan)."}
      ],
      rejections: "medavie",
      links: [{label: "Pharmacy provider guide (2016)", url: "https://docs.medaviebc.ca/providers/guides_info/Pharmacy-Guide-2.pdf"}],
      sources: ["medavieGuide", "medaviePayments", "skbcProviders", "nsSeniors", "nbApplication", "medavieFederal"]
    },
    {
      id: "atlantic-bc", name: "Atlantic Blue Cross", aliases: ["Atlantic Blue Cross Care"],
      kind: "insurer", region: "Atlantic", verified: true, see: "medavie",
      summary: "Former name of Medavie Blue Cross (renamed in 2005). Bill it as Medavie Blue Cross.",
      sources: ["abcName", "medavieHistory"]
    },
    {
      id: "greenshield", name: "Green Shield Canada", aliases: ["GSC", "GreenShield"],
      kind: "insurer", region: "National", verified: true,
      summary: "Runs its own drug claims system.",
      phones: [{label: "Contact centre for health professionals", number: "1-888-711-1119", hours: "Mon–Fri 8:30 am–8:30 pm ET"}],
      card: "greenshield",
      ids: [
        ["Family number", "The letters and digits before the hyphen (e.g. ABC123456789)."],
        ["Personal number", "After the hyphen: 00 member · 01 spouse (21, 31, 41 after remarriage) · 02, 03… dependants. Must match the person's initials."]
      ],
      notes: [
        {type: "tip", text: "Pharmacist ID is required on every claim. Only two intervention codes per claim."},
        {type: "tip", text: "Children are covered first under the parent whose birthday comes earlier in the year."}
      ],
      rejections: "greenshield",
      links: [{label: "Pharmacy claims manual (2020)", url: "https://providerconnect.ca/Carriers/GreenShield/Pharmacy/PharmacyManuals/en_CA/PharmacyClaimsManualEN.pdf"}],
      sources: ["gsManual", "gsFaq"]
    },
    {
      id: "claimsecure", name: "ClaimSecure", aliases: ["Claim Secure"],
      kind: "network", region: "National", verified: true,
      summary: "Claims administrator for drug, health and dental plans.",
      phones: [{label: "Customer response centre (drug claims)", number: "1-888-513-4464", hours: "Mon–Fri 8 am–9 pm ET · Sat 11 am–4 pm ET (providers only)"}],
      sources: ["claimSecure"]
    },
    {
      id: "claimsecure-pa", name: "ClaimSecure Patient Assistance", aliases: [],
      kind: "program", region: "National", verified: true, see: "claimsecure",
      summary: "Patient assistance cards processed by ClaimSecure. For help, call ClaimSecure's customer response centre.",
      phones: [{label: "ClaimSecure customer response centre", number: "1-888-513-4464"}],
      sources: ["claimSecure"]
    },
    {
      id: "nexgen", name: "NexgenRx", aliases: ["Nexgen Rx", "Co-operators"],
      kind: "network", region: "National", verified: true,
      summary: "Drug claims processor; The Co-operators uses it for drug claims.",
      carriers: [["97", "NexgenRx"]],
      sources: ["nexgen"]
    },
    {
      id: "cbp", name: "Canadian Benefit Providers", aliases: ["CBP", "Canadian Benefit Provider Inc."],
      kind: "network", region: "National (based in Alberta)", verified: true,
      summary: "Third-party claims administrator.",
      phones: [{label: "Provider support (as listed for dental hygienists)", number: "1-855-944-9166", ext: "280"}],
      sources: ["cdhaCarriers"]
    },
    {
      id: "sti", name: "STI Technologies", aliases: ["STI", "innoviCares"],
      kind: "program", region: "National", verified: true,
      summary: "Runs manufacturer card programs such as innoviCares. Claims go through Express Scripts Canada.",
      carriers: [["32", "STI (Express Scripts Canada)"]],
      phones: [{label: "Express Scripts Canada provider call centre", number: "1-800-563-3274"}],
      sources: ["escManual", "stiRelease"]
    },

    // ---------- Insurers on a network ----------
    {id: "canadalife", name: "Canada Life", aliases: ["Great-West Life", "GWL"], kind: "insurer", region: "National", verified: true, network: "telus",
      summary: "Drug claims go through TELUS Health.", carriers: [["11", "TELUS Health"]], card: "telus",
      phones: [{label: "TELUS Health pharmacy support centre", number: "1-800-668-1608"}],
      notes: [{type: "critical", text: "Carrier 11 is Canada Life on TELUS Health, but iA on Express Scripts Canada and Alberta Blue Cross on its own network. Check the network on the card."}],
      rejections: "telus", sources: ["telusManual", "escManual", "abcBenefact1232"]},
    {id: "sunlife", name: "Sun Life", aliases: ["Sun Life Financial"], kind: "insurer", region: "National", verified: true, network: "esc",
      summary: "Drug claims moved from TELUS Health to Express Scripts Canada (from November 2022). Patients may still show an old TELUS card.", carriers: [["16", "Express Scripts Canada"]], card: "esc",
      phones: [{label: "Express Scripts Canada provider call centre", number: "1-800-563-3274"}],
      rejections: "esc", sources: ["escManual", "sunLifeMove", "sunLifeMckesson"]},
    {id: "manulife", name: "Manulife", aliases: [], kind: "insurer", region: "National", verified: true, network: "esc",
      summary: "Drug claims go through Express Scripts Canada.", carriers: [["02", "Manulife"], ["43", "Manulife Affinity Markets"]], card: "esc",
      phones: [{label: "Express Scripts Canada provider call centre", number: "1-800-563-3274"}], rejections: "esc", sources: ["escManual"]},
    {id: "ia", name: "iA Financial Group", aliases: ["Industrial Alliance", "iA"], kind: "insurer", region: "National", verified: true, network: "esc",
      summary: "Drug claims go through Express Scripts Canada.", carriers: [["11, 73", "Express Scripts Canada"]], card: "esc",
      phones: [{label: "Express Scripts Canada provider call centre", number: "1-800-563-3274"}],
      notes: [{type: "critical", text: "Carrier 11 on Express Scripts Canada is iA, not Canada Life."}], rejections: "esc", sources: ["escManual"]},
    {id: "empire", name: "Empire Life", aliases: [], kind: "insurer", region: "National", verified: true, network: "esc",
      summary: "Drug claims go through Express Scripts Canada.", carriers: [["90", "Express Scripts Canada"]], card: "esc",
      phones: [{label: "Express Scripts Canada provider call centre", number: "1-800-563-3274"}], rejections: "esc", sources: ["escManual"]},
    {id: "gms", name: "GMS (Group Medical Services)", aliases: ["GMS"], kind: "insurer", region: "National", verified: true, network: "esc",
      summary: "Drug claims go through Express Scripts Canada.", carriers: [["49, 50", "Express Scripts Canada"]], card: "esc",
      phones: [{label: "Express Scripts Canada provider call centre", number: "1-800-563-3274"}], rejections: "esc", sources: ["escManual"]},
    {id: "manion", name: "Manion", aliases: ["Manion Wilkins","GroupHEALTH"], kind: "insurer", region: "National", verified: true, network: "esc",
      summary: "Drug claims go through Express Scripts Canada.", carriers: [["07", "Express Scripts Canada"]], card: "esc",
      phones: [{label: "Express Scripts Canada provider call centre", number: "1-800-563-3274"}], rejections: "esc", sources: ["escManual"]},
    {id: "cowan", name: "Cowan Insurance Group", aliases: ["Cowan"], kind: "insurer", region: "National", verified: true, network: "esc",
      summary: "Drug claims go through Express Scripts Canada.", carriers: [["37", "Express Scripts Canada"]], card: "esc",
      phones: [{label: "Express Scripts Canada provider call centre", number: "1-800-563-3274"}], rejections: "esc", sources: ["escManual"]},
    {id: "rwam", name: "RWAM", aliases: ["RWAM Insurance Administrators"], kind: "insurer", region: "National", verified: true, network: "esc",
      summary: "Drug claims go through Express Scripts Canada.", carriers: [["40", "Express Scripts Canada"]], card: "esc",
      phones: [{label: "Express Scripts Canada provider call centre", number: "1-800-563-3274"}], rejections: "esc", sources: ["escManual"]},
    {id: "gpm", name: "GPM group benefits", aliases: ["GPM"], kind: "insurer", region: "National", verified: true, network: "esc",
      summary: "Drug claims go through Express Scripts Canada.", carriers: [["53", "Express Scripts Canada"]], card: "esc",
      phones: [{label: "Express Scripts Canada provider call centre", number: "1-800-563-3274"}], rejections: "esc", sources: ["escManual"]},
    {id: "belair", name: "belairdirect", aliases: ["Belair"], kind: "insurer", region: "National", verified: true, network: "esc",
      summary: "Drug claims go through Express Scripts Canada.", carriers: [["55", "Express Scripts Canada"]], card: "esc",
      phones: [{label: "Express Scripts Canada provider call centre", number: "1-800-563-3274"}], rejections: "esc", sources: ["escManual"]},
    {id: "mess", name: "Ministère de l'Emploi et de la Solidarité sociale (MESS)", aliases: ["MESS","Quebec social assistance"], kind: "insurer", region: "Quebec", verified: true, network: "esc",
      summary: "Quebec government program. Claims go through Express Scripts Canada.", carriers: [["31", "Express Scripts Canada"]], card: "esc",
      phones: [{label: "Express Scripts Canada provider call centre", number: "1-800-563-3274"}], rejections: "esc", sources: ["escManual"]},
    {id: "desjardins", name: "Desjardins Insurance", aliases: ["Desjardins"], kind: "insurer", region: "National", verified: true, network: "telus",
      summary: "Drug claims go through TELUS Health. Cards have no issue number.", carriers: [["51", "TELUS Health"]], card: "telus",
      phones: [{label: "TELUS Health pharmacy support centre", number: "1-800-668-1608"}], rejections: "telus", sources: ["telusManual"]},
    {id: "beneva", name: "Beneva (formerly SSQ Insurance)", aliases: ["SSQ Financial Group", "SSQ", "La Capitale"], kind: "insurer", region: "National", verified: true, network: "telus",
      summary: "SSQ Insurance is now Beneva. Drug claims go through TELUS Health.", carriers: [["62", "TELUS Health"]], card: "telus",
      phones: [{label: "TELUS Health pharmacy support centre", number: "1-800-668-1608"}], rejections: "telus", sources: ["telusManual", "beneva"]},
    {id: "equitable", name: "Equitable Life", aliases: ["Equitable"], kind: "insurer", region: "National", verified: true, network: "telus",
      summary: "Drug claims go through TELUS Health.", carriers: [["29", "TELUS Health"]], card: "telus",
      phones: [{label: "TELUS Health pharmacy support centre", number: "1-800-668-1608"}], rejections: "telus", sources: ["telusManual"]},
    {id: "pshcp", name: "PSHCP (Public Service Health Care Plan)", aliases: ["PSHCP/SunLife", "Public Service Health Care Plan", "federal public service"], kind: "federal", region: "National", verified: true, network: "telus",
      summary: "Federal public service plan. TELUS Health processes the drug claims; Canada Life has administered it since July 1, 2023 (Sun Life before).",
      carriers: [["12", "TELUS Health"]], card: "telus",
      phones: [{label: "TELUS Health pharmacy support centre", number: "1-800-668-1608"}],
      notes: [{type: "critical", text: "Use the Canada Life benefit card for drug claims since July 1, 2023. Carrier ID stays 12."}],
      rejections: "telus", sources: ["telusPshcp", "pshcpBulletin8", "pshcpBulletin5"]},

    {id: "chambers", name: "Chambers Plan / CINUP / Johnston Group", aliases: ["Chambers of Commerce Group Insurance Plan", "CINUP", "Johnston Group"], kind: "insurer", region: "National", verified: true, network: "telus",
      summary: "Drug claims go through TELUS Health.", carriers: [["22", "TELUS Health"]], card: "telus",
      phones: [{label: "TELUS Health pharmacy support centre", number: "1-800-668-1608"}], rejections: "telus", sources: ["telusManual"]},
    {id: "uv", name: "UV Insurance", aliases: ["UV Assurance"], kind: "insurer", region: "National", verified: true, network: "telus",
      summary: "Drug claims go through TELUS Health.", carriers: [["23", "TELUS Health"]], card: "telus",
      phones: [{label: "TELUS Health pharmacy support centre", number: "1-800-668-1608"}], rejections: "telus", sources: ["telusManual"]},
    {id: "aga", name: "Group Financier AGA", aliases: ["AGA"], kind: "insurer", region: "National", verified: true, network: "telus",
      summary: "Drug claims go through TELUS Health. AGA is moving from carrier 35 (current plans) to 72 (new plans from November 2024); both work until the move is done.", carriers: [["35", "Current plans"], ["72", "New plans"]], card: "telus",
      phones: [{label: "TELUS Health pharmacy support centre", number: "1-800-668-1608"}], rejections: "telus", sources: ["telusManual"]},
    {id: "maxbenefit", name: "Maximum Benefit / First Canadian / Johnston Group", aliases: ["Maximum Benefit", "First Canadian"], kind: "insurer", region: "National", verified: true, network: "telus",
      summary: "Drug claims go through TELUS Health.", carriers: [["44", "TELUS Health"]], card: "telus",
      phones: [{label: "TELUS Health pharmacy support centre", number: "1-800-668-1608"}], rejections: "telus", sources: ["telusManual"]},
    {id: "adjudicare", name: "AdjudiCare", aliases: [], kind: "network", region: "National", verified: true, network: "telus",
      summary: "TELUS Health service used by plans such as Pacific Blue Cross My PBC Benefits. Cards have no issue number.", carriers: [["34", "TELUS Health"]], card: "telus",
      phones: [{label: "TELUS Health pharmacy support centre", number: "1-800-668-1608"}], rejections: "telus", sources: ["telusManual", "pbcProviders"]},
    {id: "esampling", name: "eSampling", aliases: [], kind: "program", region: "National", verified: true, network: "telus",
      summary: "Electronic sample program processed by TELUS Health.", carriers: [["80", "TELUS Health"]],
      phones: [{label: "TELUS Health pharmacy support centre", number: "1-800-668-1608"}], sources: ["telusManual"]},
    {id: "wsib", name: "WSIB (Ontario Workplace Safety and Insurance Board)", aliases: ["WSIB", "Ontario workers compensation"], kind: "provincial", region: "Ontario", verified: true, network: "telus",
      summary: "Ontario workers' compensation. Drug claims go through TELUS Health.", carriers: [["49", "TELUS Health"]],
      ids: [["Group", "2000"], ["Client ID", "The WSIB claim number followed by 01."]],
      notes: [{type: "critical", text: "Anything WSIB doesn't pay online can't be charged to the worker or sent to a private plan."}],
      phones: [{label: "TELUS Health pharmacy support centre", number: "1-800-668-1608"}], sources: ["wsib", "telusManual"]},
    {id: "worksafebc", name: "WorkSafeBC", aliases: ["WSBC", "WorkSafe BC"], kind: "provincial", region: "British Columbia", verified: true, network: "telus",
      summary: "BC workers' compensation. Drug claims go through TELUS Health; send them to PharmaCare with intervention code DE.", carriers: [["37", "TELUS Health"]],
      notes: [{type: "critical", text: "Anything WorkSafeBC doesn't pay online can't be charged to the worker or sent to a private plan."}],
      phones: [{label: "Prescription Drug Services (Mon–Fri 8 am–4:30 pm PT)", number: "1-888-422-2228", ext: "1655"}, {label: "TELUS Health pharmacy support centre", number: "1-800-668-1608"}],
      sources: ["worksafebcRx", "worksafebcPharm", "telusManual"]},

    // ---------- Federal programs ----------
    {id: "vac", name: "Veterans Affairs Canada (VAC)", aliases: ["VAC", "Veterans"], kind: "federal", region: "National", verified: true, network: "medavie",
      summary: "Claims go to Medavie Blue Cross with the client's Medavie health identification card.",
      carriers: [["BIN 610047", "Medavie Blue Cross"]], card: "medavie",
      phones: [{label: "Federal programs provider line", number: "1-888-261-4033"}, {label: "Authorization centre – English", number: "1-866-811-6060"}, {label: "Authorization centre – French", number: "1-866-812-5050"}],
      sources: ["vacProviders", "medavieGuide", "abcFederal"]},
    {id: "caf", name: "Canadian Armed Forces (National Defence)", aliases: ["CAF", "DND", "Canadian Forces", "Armed Forces"], kind: "federal", region: "National", verified: true, network: "medavie",
      summary: "Claims go to Medavie Blue Cross with the member's Medavie health identification card.",
      carriers: [["BIN 610047", "Medavie Blue Cross"]], card: "medavie",
      phones: [{label: "Federal programs provider line", number: "1-888-261-4033"}],
      sources: ["medavieFederal", "medavieGuide", "abcFederal", "fapPoc10"]},
    {id: "rcmp", name: "RCMP", aliases: ["Royal Canadian Mounted Police"], kind: "federal", region: "National", verified: true, network: "medavie",
      summary: "Claims go to Medavie Blue Cross with the member's Medavie health identification card. Covered drugs follow the RCMP formulary.",
      carriers: [["BIN 610047", "Medavie Blue Cross"]], card: "medavie",
      phones: [{label: "Federal programs provider line", number: "1-888-261-4033"}],
      sources: ["medavieFederal", "medavieGuide", "abcFederal", "fapPoc10"]},
    {id: "ifhp", name: "Interim Federal Health Program (IFHP)", aliases: ["IFHP", "refugee"], kind: "federal", region: "National", verified: true, network: "medavie",
      summary: "Health coverage for refugees and refugee claimants, run by Medavie Blue Cross. Don't charge the patient for covered items; check eligibility at each visit.",
      phones: [{label: "IFHP provider inquiry line", number: "1-888-614-1880"}],
      notes: [{type: "tip", text: "Special authorization requests: ePay portal, fax 506-867-3824, or the provider inquiry line."}],
      sources: ["ifhpHandbook", "ifhpHelp", "ifhpIrcc"]},
    {id: "nihb", name: "Non-Insured Health Benefits (NIHB)", aliases: ["NIHB", "First Nations", "Inuit"], kind: "federal", region: "National", verified: true, network: "esc",
      summary: "Federal coverage for eligible First Nations and Inuit. Express Scripts Canada processes the claims under separate NIHB rules.",
      carriers: [["15", "Express Scripts Canada"]],
      phones: [{label: "NIHB Drug Exception Centre (prior approval)", number: "1-800-580-0950"}],
      links: [{label: "NIHB provider and client website", url: "https://nihb.express-scripts.ca"}],
      sources: ["nihbContact", "nihbUpdate", "escManual"]},

    // ---------- Nova Scotia ----------
    {id: "ns-pharmacare", name: "Nova Scotia Pharmacare (MSI)", aliases: ["MSI Pharmacare (NS)", "Seniors Pharmacare", "Family Pharmacare", "MSI", "NS Pharmacare"], kind: "provincial", region: "Nova Scotia", verified: true,
      summary: "Seniors', Family and other provincial programs, administered by Medavie Blue Cross. Pharmacare pays last: bill private insurance first.",
      phones: [{label: "Pharmacy claims (claims, benefits, eligibility)", number: "1-800-305-5026", local: "902-496-7001"}, {label: "Sensor-based glucose monitoring program", number: "1-877-330-0323", local: "902-496-5667"}, {label: "Drug Assistance for Cancer Patients", number: "1-888-894-5353"}],
      card: "healthcard",
      ids: [["Client ID", "The Nova Scotia Health Card number (Seniors', Family, Drug Assistance for Cancer Patients)."], ["Palliative Care Drug Program", "Carrier ID NS."]],
      notes: [
        {type: "critical", text: "Pharmacare is payer of last resort: submit to any private insurance first."},
        {type: "tip", text: "Exception status drug requests: fax 902-496-4440 or toll-free fax 1-888-594-4440."}
      ],
      links: [{label: "Pharmacy guide", url: "https://novascotia.ca/dhw/pharmacare/documents/Pharmacy-Guide.pdf"}],
      sources: ["nsGuide", "nsContact", "nsSeniors"]},
    {id: "ns-dap", name: "Nova Scotia Diabetes Assistance Program", aliases: ["Nova Scotia Diabetic Assistance", "DAP"], kind: "provincial", region: "Nova Scotia", verified: true, see: "ns-pharmacare",
      summary: "Closed to new members since April 1, 2010. Existing members pay their copay and deductible.",
      phones: [{label: "Pharmacy claims", number: "1-800-305-5026", local: "902-496-7001"}],
      sources: ["nsGuide"]},
    {id: "ns-pmp", name: "Nova Scotia Prescription Monitoring Program", aliases: ["Nova Scotia Triplicate PMP", "PMP", "triplicate"], kind: "provincial", region: "Nova Scotia", verified: true,
      summary: "Monitoring program for monitored drugs, not a drug plan.",
      phones: [{label: "Prescription Monitoring Program", number: "1-877-476-7767", local: "902-496-7123"}],
      sources: ["nsGuide"]},
    {id: "ns-wcb", name: "Workers' Compensation Board of Nova Scotia", aliases: ["Workers Compensation", "WCB"], kind: "provincial", region: "Nova Scotia", verified: true, network: "medavie",
      summary: "Medavie Blue Cross adjudicates WCB drug claims. The client ID is checked against the worker's name and WCB claim number.",
      phones: [{label: "WCB Nova Scotia (toll-free)", number: "1-800-870-3331"}],
      notes: [{type: "tip", text: "Client ID error: check the name and WCB claim number; WCB can confirm them by phone."}],
      sources: ["wcbNsMessages"]},

    // ---------- Other provinces / Blue Cross ----------
    {id: "nb-pdp", name: "New Brunswick Prescription Drug Program", aliases: ["NB Drug Plans", "New Brunswick Drug Plan", "NBPDP"], kind: "provincial", region: "New Brunswick", verified: true,
      summary: "Provincial plans, administered by Medavie Blue Cross.",
      carriers: [["NB", "Carrier ID"]],
      ids: [["Group", "The plan identification letter."]],
      phones: [{label: "NB Drug Plans (Mon–Fri 8 am–5 pm)", number: "1-506-867-4515"}, {label: "NB Prescription Drug Programs (Medavie)", number: "1-800-332-3691"}],
      sources: ["nbClaims", "medavieGuide", "nbApplication"]},
    {id: "abc", name: "Alberta Blue Cross", aliases: ["ABC"], kind: "insurer", region: "Alberta", verified: true,
      summary: "Runs its own network. Carrier code 11 is for Alberta Blue Cross employer direct-bill plans.",
      carriers: [["11", "Alberta Blue Cross employer plans"]], card: "abc",
      phones: [{label: "Pharmacy provider relations (toll-free)", number: "1-800-361-9632"}, {label: "Edmonton and area", number: "780-498-8370"}, {label: "Calgary and area", number: "403-294-4041"}],
      ids: [["ID number", "10 digits (add leading zeros), then the 2-digit patient code. 1234567-33 → 0001234567 + 33."]],
      sources: ["abcBenefact", "abcBenefact1232", "abcContact"]},
    {id: "skbc", name: "Saskatchewan Blue Cross", aliases: ["SK Blue Cross"], kind: "insurer", region: "Saskatchewan", verified: true,
      summary: "Pharmacy claims use its own IIN and carrier ID.",
      carriers: [["46", "Carrier ID (IIN 611797)"]], card: "skbc",
      phones: [{label: "Saskatchewan Blue Cross", number: "1-800-667-6853"}],
      ids: [["Group", "5-digit policy number."], ["Client ID", "1–10 digits, without the hyphen and patient code."], ["Patient code", "The 1–2 digits after the hyphen."]],
      sources: ["skbcProviders", "skbcQuickRef"]},
    {id: "mbbc", name: "Manitoba Blue Cross", aliases: ["MB Blue Cross"], kind: "insurer", region: "Manitoba", verified: true,
      summary: "Runs its own network.",
      carriers: [["02", "Carrier ID (BIN 610530)"]],
      phones: [{label: "Manitoba Blue Cross", number: "1-888-596-1032", ext: "8856"}],
      notes: [{type: "critical", text: "Carrier 02 here is Manitoba Blue Cross; on Express Scripts Canada, 02 is Manulife."}],
      sources: ["skbcProviders", "abcNational"]},
    {id: "pbc", name: "Pacific Blue Cross", aliases: ["My PBC Benefits", "PBC"], kind: "insurer", region: "British Columbia", verified: true, network: "telus",
      summary: "My PBC Benefits drug claims go through TELUS Health AdjudiCare.",
      carriers: [["34", "TELUS AdjudiCare"]], card: "telus",
      phones: [{label: "My PBC Benefits", number: "1-866-240-7492"}],
      sources: ["pbcProviders", "skbcProviders"]},

    // ---------- On the list, not yet checked ----------
    ...[
      ["esorse", "eSorse"], ["innomar", "Innomar"], ["johnson", "Johnson Insurance", ["Johnson's Insurance", "Johnson Inc."]],
      ["mhcs", "Managed Health Care Services", ["MHCS"]], ["mdm", "MDM"], ["medicas", "Medic AS"],
      ["nunatsiavut", "Nunatsiavut Government, Dept. of Health", ["Nunatsiavut"]], ["obc", "Ontario Blue Cross"],
      ["segic", "SEGIC"], ["simple", "Simple Employee Solutions Benefits"], ["ns-dis", "Nova Scotia DIS", ["Drug Information System"]]
    ].map(([id, name, aliases = []]) => ({id, name, aliases, kind: "unverified", region: "", verified: false, summary: "Not checked yet. Use the phone number on the patient's card.", sources: []}))
  ];

  const api = {CHECKED, SOURCES, REJECTIONS, plans};
  globalThis.CALENDRX_INSURANCE = api;
  if (typeof module !== "undefined") module.exports = api;
})();
