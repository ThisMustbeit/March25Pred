const APP_CONFIG = {
  epsilon: 1e-6,
  defaultCustomSegmentCount: 3,
  maxCustomSegmentCount: 40,
  messages: {
    exactDoseWarning: "Can't be made exactly with the selected strengths. Tablet count not shown.",
    noSchedule: "No taper days to display yet.",
    customMode: "Custom taper override",
    standardMode: "Standard step taper",
  },
  defaults: {
    taper: {
      drugName: "",
      dosageForm: "tablet",
      solutionUnit: "ml",
      startingDose: "",
      doseChangePerStep: "",
      doseChangeDirection: "reduce",
      daysPerStep: "",
      totalSteps: "",
      finalDose: "",
      totalStepsMode: "manual",
      standardTaperDriver: "steps",
      minDoseClamp: "0",
      maxDoseClamp: "1000",
      tabletStrengthA: "",
      tabletStrengthB: "",
      tabletStrengthC: "",
    },
    exampleTaper: {
      drugName: "Prednisone",
      dosageForm: "tablet",
      solutionUnit: "ml",
      startingDose: "50",
      doseChangePerStep: "4",
      doseChangeDirection: "reduce",
      daysPerStep: "2",
      totalSteps: "30",
      finalDose: "",
      totalStepsMode: "manual",
      standardTaperDriver: "steps",
      minDoseClamp: "0",
      maxDoseClamp: "1000",
      tabletStrengthA: "5",
      tabletStrengthB: "",
      tabletStrengthC: "1",
    },
    exampleCustomSegments: [
      ["0", "7", "1"],
      ["-10", "7", "1"],
      ["-5", "14", "10"],
    ],
  },
};

const MedicationTerms = {
  normalizeDosageForm(value) {
    if (value === "capsule" || value === "solution") return value;
    return "tablet";
  },

  normalizeSolutionUnit(value) {
    return value === "drop" ? "drop" : "ml";
  },

  solutionUnitLabel(solutionUnit, count = 2) {
    const normalized = MedicationTerms.normalizeSolutionUnit(solutionUnit);
    if (normalized === "ml") {
      return "mL";
    }
    return count === 1 ? "drop" : "drops";
  },

  solutionStrengthSuffix(solutionUnit) {
    const normalized = MedicationTerms.normalizeSolutionUnit(solutionUnit);
    return normalized === "ml" ? "mg/mL" : "mg/drop";
  },

  singular(dosageForm, solutionUnit = "ml") {
    const normalized = MedicationTerms.normalizeDosageForm(dosageForm);
    if (normalized === "solution") {
      return MedicationTerms.solutionUnitLabel(solutionUnit, 1);
    }
    return normalized;
  },

  plural(dosageForm, solutionUnit = "ml") {
    const normalized = MedicationTerms.normalizeDosageForm(dosageForm);
    if (normalized === "solution") {
      return MedicationTerms.solutionUnitLabel(solutionUnit, 2);
    }
    return `${MedicationTerms.singular(dosageForm)}s`;
  },

  titleSingular(dosageForm, solutionUnit = "ml") {
    const singular = MedicationTerms.singular(dosageForm, solutionUnit);
    return singular.charAt(0).toUpperCase() + singular.slice(1);
  },

  strengthLabel(key, dosageForm, solutionUnit = "ml") {
    if (MedicationTerms.normalizeDosageForm(dosageForm) === "solution") {
      return "";
    }

    return `${MedicationTerms.titleSingular(dosageForm, solutionUnit)} Strength ${key} (mg)`;
  },

  scheduleColumnLabel(key, dosageForm, solutionUnit = "ml") {
    if (MedicationTerms.normalizeDosageForm(dosageForm) === "solution") {
      return "";
    }

    return `${MedicationTerms.titleSingular(dosageForm, solutionUnit)} ${key}`;
  },

  partialLabel(dosageForm, solutionUnit = "ml") {
    return `Allow partial ${MedicationTerms.plural(dosageForm, solutionUnit)}`;
  },

  usageLabel(strengthValue, dosageForm, solutionUnit = "ml") {
    if (MedicationTerms.normalizeDosageForm(dosageForm) === "solution") {
      return "";
    }

    return `${Formatters.dose(strengthValue)} ${MedicationTerms.plural(dosageForm, solutionUnit)} used`;
  },

  lineItem(strengthValue, count, dosageForm, solutionUnit = "ml") {
    if (MedicationTerms.normalizeDosageForm(dosageForm) === "solution") {
      return `${Formatters.tabletCount(count)} ${MedicationTerms.solutionUnitLabel(
        solutionUnit,
        count
      )} of ${Formatters.dose(strengthValue).replace(" mg", "")} ${MedicationTerms.solutionStrengthSuffix(
        solutionUnit
      )}`;
    }

    return `${Formatters.tabletCount(count)} ${Formatters.plural(
      MedicationTerms.singular(dosageForm, solutionUnit),
      count
    )} of ${Formatters.dose(strengthValue)}`;
  },

  compactLineItem(strengthValue, count, dosageForm, solutionUnit = "ml") {
    if (MedicationTerms.normalizeDosageForm(dosageForm) === "solution") {
      return `${Formatters.tabletCount(count)} ${MedicationTerms.solutionUnitLabel(
        solutionUnit,
        count
      )} x ${Formatters.dose(strengthValue).replace(" mg", "")} ${MedicationTerms.solutionStrengthSuffix(
        solutionUnit
      )}`;
    }

    return `${Formatters.tabletCount(count)} x ${Formatters.dose(strengthValue)}`;
  },

  settingsTitle(dosageForm, solutionUnit = "ml") {
    if (MedicationTerms.normalizeDosageForm(dosageForm) === "solution") {
      return "";
    }

    return `${MedicationTerms.titleSingular(dosageForm, solutionUnit)} strengths used`;
  },

  printableTitle(drugName) {
    const normalized = String(drugName || "").trim();
    return normalized || APP_CONFIG.defaults.taper.drugName;
  },
};

const DateUtils = {
  normalize(date) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate());
  },

  addDays(date, days) {
    const copy = DateUtils.normalize(date);
    copy.setDate(copy.getDate() + days);
    return copy;
  },

  isSameDate(a, b) {
    return (
      a.getFullYear() === b.getFullYear() &&
      a.getMonth() === b.getMonth() &&
      a.getDate() === b.getDate()
    );
  },

  firstDayOfMonth(date) {
    return new Date(date.getFullYear(), date.getMonth(), 1);
  },

  monthEndExclusive(date) {
    return new Date(date.getFullYear(), date.getMonth() + 1, 1);
  },

  sundayOffset(date) {
    return DateUtils.normalize(date).getDay();
  },

  gridStartDate(date) {
    return DateUtils.addDays(date, -DateUtils.sundayOffset(date));
  },

  toDateInputValue(date) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(
      date.getDate()
    ).padStart(2, "0")}`;
  },
};

const NumberUtils = {
  isNearZero(value) {
    return Math.abs(value) <= APP_CONFIG.epsilon;
  },

  clamp(value, minValue, maxValue) {
    return Math.min(maxValue, Math.max(minValue, value));
  },

  sanitizeRemainder(value) {
    return NumberUtils.isNearZero(value) ? 0 : Number(value.toFixed(6));
  },

  parseOptionalNumber(value) {
    if (value === "") return null;
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  },

  parseOptionalInteger(value) {
    if (value === "") return null;
    const parsed = Number(value);
    return Number.isInteger(parsed) ? parsed : null;
  },
};

const Formatters = {
  date(date) {
    return date.toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  },

  monthYear(date) {
    return date.toLocaleDateString(undefined, {
      year: "numeric",
      month: "long",
    });
  },

  monthName(date) {
    return date.toLocaleDateString(undefined, {
      month: "long",
    });
  },

  shortDateRange(startDate, endDate) {
    if (!startDate || !endDate) return "";

    const start = DateUtils.normalize(startDate);
    const end = DateUtils.normalize(endDate);
    const sameYear = start.getFullYear() === end.getFullYear();
    const sameMonth = sameYear && start.getMonth() === end.getMonth();

    if (sameMonth) {
      return `${start.toLocaleDateString(undefined, {
        month: "short",
      })} ${start.getDate()}-${end.getDate()}, ${start.getFullYear()}`;
    }

    if (sameYear) {
      return `${start.toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
      })} to ${end.toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
      })}, ${start.getFullYear()}`;
    }

    return `${start.toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
    })} to ${end.toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
    })}`;
  },

  dose(value) {
    const normalized = Number(value);
    const text = Number.isInteger(normalized)
      ? String(normalized)
      : normalized.toFixed(1).replace(/\.0$/, "");
    return `${text} mg`;
  },

  tabletCount(value) {
    const normalized = Number(value);
    if (Number.isInteger(normalized)) {
      return String(normalized);
    }
    return normalized.toFixed(1).replace(/\.0$/, "");
  },

  ordinal(value) {
    const normalized = Number(value);
    const mod100 = normalized % 100;
    if (mod100 >= 11 && mod100 <= 13) {
      return `${normalized}th`;
    }

    switch (normalized % 10) {
      case 1:
        return `${normalized}st`;
      case 2:
        return `${normalized}nd`;
      case 3:
        return `${normalized}rd`;
      default:
        return `${normalized}th`;
    }
  },

  plural(word, count) {
    return count === 1 ? word : `${word}s`;
  },
};

const Messages = {
  exactDoseWarning() {
    return APP_CONFIG.messages.exactDoseWarning;
  },

  modeLabel(useCustomOverride) {
    return useCustomOverride ? APP_CONFIG.messages.customMode : APP_CONFIG.messages.standardMode;
  },
};

const Html = {
  escape(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  },
};

const ConfigCode = {
  prefix: "MTP2-",
  legacyPrefix: "MTP1-",
  fieldOrder: [
    "drugName",
    "taperStartDate",
    "solutionUnit",
    "startingDose",
    "doseChangePerStep",
    "daysPerStep",
    "totalSteps",
    "finalDose",
    "tabletStrengthA",
    "tabletStrengthB",
    "tabletStrengthC",
  ],

  encodePart(value) {
    return encodeURIComponent(String(value ?? ""));
  },

  decodePart(value) {
    return decodeURIComponent(value || "");
  },

  trimTrailingEmpty(values) {
    const trimmed = [...values];
    while (trimmed.length > 0 && trimmed[trimmed.length - 1] === "") {
      trimmed.pop();
    }
    return trimmed;
  },

  buildFlags(state) {
    const form = state.form || {};
    return [
      state.printLayout === "portrait" ? "p" : "l",
      form.useCustomOverride === "true" ? "a" : "s",
      form.dosageForm === "capsule" ? "c" : form.dosageForm === "solution" ? "s" : "t",
      form.doseChangeDirection === "increase" ? "i" : "r",
      form.totalStepsMode === "discontinuation" ? "d" : "m",
      form.standardTaperDriver === "finalDose" ? "f" : "s",
      form.allowPartialTablets ? "1" : "0",
    ].join("");
  },

  parseFlags(flags = "") {
    return {
      printLayout: flags[0] === "p" ? "portrait" : "landscape",
      useCustomOverride: flags[1] === "a" ? "true" : "false",
      dosageForm: flags[2] === "c" ? "capsule" : flags[2] === "s" ? "solution" : "tablet",
      doseChangeDirection: flags[3] === "i" ? "increase" : "reduce",
      totalStepsMode: flags[4] === "d" ? "discontinuation" : "manual",
      standardTaperDriver: flags[5] === "f" ? "finalDose" : "steps",
      allowPartialTablets: flags[6] === "1",
    };
  },

  allowedKeysToMask(keys = []) {
    const normalized = new Set(Array.isArray(keys) ? keys : []);
    return ["A", "B", "C"].reduce((mask, key, index) => {
      if (!normalized.has(key)) return mask;
      return mask + 2 ** index;
    }, 0);
  },

  maskToAllowedKeys(maskValue) {
    const mask = Number(maskValue || 0);
    return ["A", "B", "C"].filter((_, index) => (mask & 2 ** index) !== 0);
  },

  isMeaningfulSegment(segment) {
    if (!segment) return false;

    const hasValue =
      String(segment.doseChange ?? "") !== "" ||
      String(segment.daysPerStep ?? "") !== "" ||
      String(segment.repeats ?? "") !== "";

    const mask = ConfigCode.allowedKeysToMask(segment.allowedStrengthKeys);
    return hasValue || mask !== 7;
  },

  serializeSegments(segments = []) {
    const meaningfulCount = segments.reduce((count, segment, index) => {
      return ConfigCode.isMeaningfulSegment(segment) ? index + 1 : count;
    }, 0);

    return segments
      .slice(0, meaningfulCount)
      .map((segment) =>
        [
          segment?.doseChange ?? "",
          segment?.daysPerStep ?? "",
          segment?.repeats ?? "",
          String(ConfigCode.allowedKeysToMask(segment?.allowedStrengthKeys)),
        ]
          .map((value) => ConfigCode.encodePart(value))
          .join(",")
      )
      .join("~");
  },

  deserializeSegments(segmentText = "") {
    if (!segmentText) return [];

    return segmentText.split("~").map((rowText) => {
      const [doseChange = "", daysPerStep = "", repeats = "", mask = "7"] = rowText.split(",");
      return {
        doseChange: ConfigCode.decodePart(doseChange),
        daysPerStep: ConfigCode.decodePart(daysPerStep),
        repeats: ConfigCode.decodePart(repeats),
        allowedStrengthKeys: ConfigCode.maskToAllowedKeys(ConfigCode.decodePart(mask)),
      };
    });
  },

  encode(state) {
    const flags = ConfigCode.buildFlags(state);
    const fieldValues = ConfigCode.trimTrailingEmpty(
      ConfigCode.fieldOrder.map((key) => ConfigCode.encodePart(state.form?.[key] ?? ""))
    );
    const alternates = String(state.customAlternates || "");
    const segmentText = ConfigCode.serializeSegments(state.customSegments) + (alternates ? "!" + ConfigCode.encodePart(alternates) : "");
    return [ConfigCode.prefix + flags, ...fieldValues, segmentText].join("|");
  },

  decodeLegacy(code) {
    const payload = code.slice(ConfigCode.legacyPrefix.length);
    const normalized = payload.replace(/-/g, "+").replace(/_/g, "/");
    const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "=");
    const binary = atob(padded);
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    const json = new TextDecoder().decode(bytes);
    return JSON.parse(json);
  },

  decodeCompact(code) {
    const parts = code.split("|");
    const [prefixAndFlags, ...rest] = parts;
    const flags = prefixAndFlags.slice(ConfigCode.prefix.length);
    const parsedFlags = ConfigCode.parseFlags(flags);
    // The dose-list part is always last. Empty trailing fields are trimmed from codes, so it can sit
    // before the end of fieldOrder: recognise it by its separators (field values are URL-encoded).
    const last = rest[rest.length - 1] ?? "";
    const hasSegmentPart = rest.length > ConfigCode.fieldOrder.length || /[,~!]/.test(last);
    const [segmentText = "", alternatesText = ""] = (hasSegmentPart ? rest.pop() : "").split("!");
    const formValues = {};

    ConfigCode.fieldOrder.forEach((key, index) => {
      formValues[key] = ConfigCode.decodePart(rest[index] ?? "");
    });

    return {
      version: 2,
      printLayout: parsedFlags.printLayout,
      form: {
        ...formValues,
        dosageForm: parsedFlags.dosageForm,
        doseChangeDirection: parsedFlags.doseChangeDirection,
        totalStepsMode: parsedFlags.totalStepsMode,
        standardTaperDriver: parsedFlags.standardTaperDriver,
        useCustomOverride: parsedFlags.useCustomOverride,
        allowPartialTablets: parsedFlags.allowPartialTablets,
      },
      customSegments: ConfigCode.deserializeSegments(segmentText),
      customAlternates: ConfigCode.decodePart(alternatesText),
    };
  },

  decode(code) {
    if (typeof code !== "string") {
      throw new Error("Invalid configuration code format.");
    }

    if (code.startsWith(ConfigCode.prefix)) {
      return ConfigCode.decodeCompact(code);
    }

    if (code.startsWith(ConfigCode.legacyPrefix)) {
      return ConfigCode.decodeLegacy(code);
    }

    throw new Error("Invalid configuration code format.");
  },

  captureCurrentState() {
    const customSegments = [...DOMRefs.customSegmentBody.querySelectorAll("tr")].map((row, index) => {
      const fields = UISetup.getCustomRowFields(row);
      const signedDoseChange =
        index === 0
          ? "0"
          : String(
              InputFactory.signedDoseChange(
                NumberUtils.parseOptionalNumber(fields.doseChangeInput.value),
                UISetup.getCustomSegmentDirection(fields)
              ) ?? ""
            );
      return {
        doseChange: signedDoseChange,
        daysPerStep: fields.daysPerStepInput.value,
        repeats: index === 0 ? "1" : fields.repeatsInput.value,
        allowedStrengthKeys: fields.strengthOptions
          .map((option) => option.querySelector(".segment-strength-toggle"))
          .filter((toggle) => toggle && !toggle.disabled && toggle.checked)
          .map((toggle) => toggle.dataset.strengthKey),
      };
    });

    return {
      version: 1,
      printLayout: DOMRefs.printLayoutSelect.value,
      form: {
        drugName: DOMRefs.form.drugName.value,
        taperStartDate: DOMRefs.form.taperStartDate.value,
        solutionUnit: DOMRefs.form.solutionUnit?.value || APP_CONFIG.defaults.taper.solutionUnit,
        startingDose: DOMRefs.form.startingDose.value,
        dosageForm: DOMRefs.form.dosageForm.value,
        doseChangePerStep: DOMRefs.form.doseChangePerStep.value,
        doseChangeDirection: DOMRefs.doseChangeDirectionInput.value,
        daysPerStep: DOMRefs.form.daysPerStep.value,
        totalSteps: DOMRefs.form.totalSteps.value,
        finalDose: DOMRefs.finalDoseInput.value,
        totalStepsMode: DOMRefs.totalStepsModeInput.value,
        standardTaperDriver: UISetup.getStandardTaperDriver(),
        useCustomOverride: DOMRefs.useCustomOverrideInput.value,
        allowPartialTablets: DOMRefs.form.allowPartialTablets.checked,
        tabletStrengthA: DOMRefs.form.tabletStrengthA.value,
        tabletStrengthB: DOMRefs.form.tabletStrengthB.value,
        tabletStrengthC: DOMRefs.form.tabletStrengthC.value,
      },
      customSegments,
      customAlternates: Alternates.field()?.value || "",
    };
  },

  normalizeImportedState(state) {
    if (!state || typeof state !== "object") {
      throw new Error("Configuration code is missing data.");
    }

    return {
      printLayout: state.printLayout === "portrait" ? "portrait" : "landscape",
      form: {
        ...APP_CONFIG.defaults.taper,
        ...(state.form || {}),
      },
      customSegments: Array.isArray(state.customSegments) ? state.customSegments : [],
      customAlternates: Alternates.serialize(Alternates.parse(state.customAlternates || "")),
    };
  },
};

const Strengths = {
  create(inputValues) {
    if (MedicationTerms.normalizeDosageForm(inputValues.dosageForm) === "solution") {
      return [];
    }

    return [
      {
        key: "A",
        value: inputValues.tabletStrengthA ?? null,
        allowPartial: Boolean(inputValues.allowPartialTablets),
      },
      {
        key: "B",
        value: inputValues.tabletStrengthB ?? null,
        allowPartial: Boolean(inputValues.allowPartialTablets),
      },
      {
        key: "C",
        value: inputValues.tabletStrengthC ?? null,
        allowPartial: Boolean(inputValues.allowPartialTablets),
      },
      ].filter((strength) => strength.value != null && strength.value > 0);
  },

  filterByKeys(strengths, allowedKeys = null) {
    if (!Array.isArray(allowedKeys)) {
      return strengths;
    }

    const allowed = new Set(allowedKeys);
    return strengths.filter((strength) => allowed.has(strength.key));
  },

  validateOrder(strengths) {
    const errors = [];
    for (let index = 0; index < strengths.length - 1; index += 1) {
      if (strengths[index].value < strengths[index + 1].value) {
        errors.push(
          `Strength ${strengths[index].key} should be greater than or equal to strength ${strengths[index + 1].key}.`
        );
      }
    }
    return errors;
  },

  getTabletStep(strength) {
    return strength.allowPartial ? 0.5 : 1;
  },

  buildEmptyAllocationResult(strengths) {
    return {
      allocations: strengths.map((strength) => ({
        key: strength.key,
        strength: strength.value,
        count: 0,
        usedPartial: false,
      })),
      finalRemainder: 0,
      usedPartialTablet: false,
    };
  },

  buildAllocationResult(strengths, counts, finalRemainder) {
    const allocations = strengths.map((strength, index) => ({
      key: strength.key,
      strength: strength.value,
      count: counts[index] ?? 0,
      usedPartial: !Number.isInteger(counts[index] ?? 0),
    }));

    return {
      allocations,
      finalRemainder: NumberUtils.sanitizeRemainder(finalRemainder),
      usedPartialTablet: allocations.some((item) => item.usedPartial),
    };
  },

  allocateDoseWholeOnly(doseMg, strengths) {
    let remaining = NumberUtils.isNearZero(doseMg) ? 0 : doseMg;
    const counts = strengths.map((strength) => {
      const count = Math.floor(remaining / strength.value);
      remaining -= count * strength.value;
      return count;
    });

    return Strengths.buildAllocationResult(strengths, counts, remaining);
  },

  compareCandidates(candidateA, candidateB) {
    if (!candidateA) return candidateB;
    if (!candidateB) return candidateA;

    if (candidateA.partialUnits !== candidateB.partialUnits) {
      return candidateA.partialUnits < candidateB.partialUnits ? candidateA : candidateB;
    }

    if (candidateA.totalTablets !== candidateB.totalTablets) {
      return candidateA.totalTablets < candidateB.totalTablets ? candidateA : candidateB;
    }

    for (let index = 0; index < candidateA.counts.length; index += 1) {
      if (candidateA.counts[index] !== candidateB.counts[index]) {
        return candidateA.counts[index] > candidateB.counts[index] ? candidateA : candidateB;
      }
    }

    return candidateA;
  },

  createCandidate(counts) {
    return {
      counts,
      partialUnits: counts.filter((count) => !Number.isInteger(count)).length,
      totalTablets: counts.reduce((sum, count) => sum + count, 0),
    };
  },

  findExactAllocationWithPartials(doseMg, strengths) {
    const targetDose = NumberUtils.isNearZero(doseMg) ? 0 : doseMg;
    let bestCandidate = null;

    const search = (index, remaining, counts) => {
      if (index === strengths.length) {
        if (NumberUtils.isNearZero(remaining)) {
          bestCandidate = Strengths.compareCandidates(bestCandidate, Strengths.createCandidate(counts));
        }
        return;
      }

      const strength = strengths[index];
      const step = Strengths.getTabletStep(strength);
      const maxCount = Math.floor(targetDose / strength.value / step) * step;

      for (let count = maxCount; count >= 0; count -= step) {
        const doseUsed = count * strength.value;
        const nextRemaining = NumberUtils.sanitizeRemainder(remaining - doseUsed);
        if (nextRemaining < -APP_CONFIG.epsilon) {
          continue;
        }

        search(index + 1, nextRemaining, [...counts, Number(NumberUtils.sanitizeRemainder(count))]);
      }
    };

    search(0, targetDose, []);
    return bestCandidate ? Strengths.buildAllocationResult(strengths, bestCandidate.counts, 0) : null;
  },

  allocateDose(doseMg, strengths, options = {}) {
    if (NumberUtils.isNearZero(doseMg)) {
      return Strengths.buildEmptyAllocationResult(strengths);
    }

    const wholeOnlyResult = Strengths.allocateDoseWholeOnly(doseMg, strengths);
    if (!options.allowPartialTablets || NumberUtils.isNearZero(wholeOnlyResult.finalRemainder)) {
      return wholeOnlyResult;
    }

    const exactPartialResult = Strengths.findExactAllocationWithPartials(doseMg, strengths);
    return exactPartialResult || wholeOnlyResult;
  },

  buildTabletLines(allocations, dosageForm = "tablet", solutionUnit = "ml") {
    return allocations
      .filter((item) => item.count > 0)
      .map(
        (item) => MedicationTerms.lineItem(item.strength, item.count, dosageForm, solutionUnit)
      );
  },

  buildCompactSummary(allocations, doseMg, dosageForm = "tablet", solutionUnit = "ml") {
    const parts = allocations
      .filter((item) => item.count > 0)
      .map((item) => MedicationTerms.compactLineItem(item.strength, item.count, dosageForm, solutionUnit));

    if (parts.length === 0 && NumberUtils.isNearZero(doseMg)) {
      return "";
    }

    return parts.join("\n");
  },
};

const Validation = {
  validateInputs(inputs, {skipStrengths=false} = {}) {
    const errors = [];
    const isSolution = inputs.dosageForm === "solution";

    if (!inputs.taperStartDate) errors.push("Taper start date is required.");
    if (inputs.startingDose == null || inputs.startingDose < 0) {
      errors.push("Starting daily dose must be 0 or greater.");
    }
    if (!inputs.useCustomOverride) {
      if (inputs.doseChangePerStep == null) {
        errors.push("Dose change per step is required.");
      }
      if (inputs.daysPerStep == null || inputs.daysPerStep < 1) {
        errors.push("Days per step must be at least 1.");
      }
      if (inputs.totalStepsMode === "discontinuation") {
        if (inputs.doseChangePerStep == null || inputs.doseChangePerStep >= 0) {
          errors.push("Til discontinuation requires a reducing dose change greater than 0.");
        } else if (inputs.totalSteps == null || inputs.totalSteps < 0) {
          errors.push("Unable to calculate total taper steps til discontinuation.");
        }
      } else if (inputs.standardTaperDriver === "finalDose") {
        if (inputs.finalDose == null || inputs.finalDose < 0) {
          errors.push("Final dose must be 0 or greater.");
        } else if (inputs.doseChangePerStep === 0 && inputs.finalDose !== inputs.startingDose) {
          errors.push("A zero dose change can only support a final dose equal to the starting dose.");
        } else if (inputs.doseChangePerStep < 0 && inputs.finalDose > inputs.startingDose) {
          errors.push("For a reducing taper, final dose cannot be greater than the starting dose.");
        } else if (inputs.doseChangePerStep > 0 && inputs.finalDose < inputs.startingDose) {
          errors.push("For an increasing taper, final dose cannot be less than the starting dose.");
        } else if (inputs.totalSteps == null || inputs.totalSteps < 1) {
          errors.push("Unable to calculate total taper steps for the requested final dose.");
        }
      } else if (inputs.totalSteps == null || inputs.totalSteps < 0) {
        errors.push("Total taper steps must be 0 or greater.");
      }
    }
    if (inputs.minDoseClamp == null || inputs.maxDoseClamp == null) {
      errors.push("Minimum and maximum dose clamps are required.");
    } else if (inputs.minDoseClamp > inputs.maxDoseClamp) {
      errors.push("Minimum dose clamp cannot be greater than maximum dose clamp.");
    }
    if (!isSolution && !skipStrengths && !inputs.doseOnly) {
      if (inputs.tabletStrengthA == null || inputs.tabletStrengthA <= 0) {
        errors.push("Strength A is required and must be greater than 0.");
      }
      if (inputs.tabletStrengthB != null && inputs.tabletStrengthB <= 0) {
        errors.push("Strength B must be greater than 0 if provided.");
      }
      if (inputs.tabletStrengthC != null && inputs.tabletStrengthC <= 0) {
        errors.push("Strength C must be greater than 0 if provided.");
      }

      errors.push(...Strengths.validateOrder(inputs.strengths));
    }

    if (inputs.useCustomOverride) {
      const usedSegments = inputs.customSegments.filter(Boolean);
      if (usedSegments.length === 0) {
        errors.push("At least one complete custom taper row is required when custom override is enabled.");
      }
    }

    return errors;
  },

  validateCustomSegment(segment, index) {
    const errors = [];
    if (segment.repeats < 0 || segment.repeats > 100) {
      errors.push(`Custom row ${index + 1} repeats must be between 0 and 100.`);
    }

    if (segment.repeats === 0) {
      return errors;
    }

    if (segment.daysPerStep < 1 || segment.daysPerStep > 365) {
      errors.push(`Custom row ${index + 1} days per step must be between 1 and 365.`);
    }
    if (index !== 0 && (segment.doseChange < -1000 || segment.doseChange > 1000)) {
      errors.push(`Custom row ${index + 1} dose change must be between -1000 and 1000 mg.`);
    }
    return errors;
  },
};

// Alternating doses: a dose-list line can alternate day by day between its dose and a second dose
// ("200 mg alternating with 150 mg daily"). Stored in a hidden field as "line:dose" pairs, where
// line 0 is the starting dose and each later line is one repeat of a custom segment.
const Alternates = {
  field() {
    return document.getElementById("custom-alternates");
  },

  parse(text = "") {
    const map = new Map();
    String(text || "").split(",").forEach((part) => {
      const [lineText, doseText] = part.split(":");
      const line = Number.parseInt(lineText, 10);
      const dose = NumberUtils.parseOptionalNumber(doseText);
      if (Number.isInteger(line) && line >= 0 && dose != null && dose > 0) map.set(line, dose);
    });
    return map;
  },

  serialize(map) {
    return [...map].sort((a, b) => a[0] - b[0]).map(([line, dose]) => `${line}:${dose}`).join(",");
  },

  // Day ranges of the alternating lines, worked out from the segments the same way the dose list is.
  spans(segments = [], map = new Map()) {
    if (!map.size) return [];
    const spans = [];
    let day = 0;
    let line = 0;
    segments.forEach((segment, index) => {
      if (index > 0 && (!segment || !(segment.repeats > 0))) return;
      const repeats = index === 0 ? 1 : segment.repeats;
      const days = segment?.daysPerStep > 0 ? segment.daysPerStep : 0;
      for (let repeat = 0; repeat < repeats; repeat += 1) {
        if (map.has(line) && days > 0) spans.push({ start: day, days, dose: map.get(line) });
        day += days;
        line += 1;
      }
    });
    return spans;
  },

  read(segments) {
    return Alternates.spans(segments, Alternates.parse(Alternates.field()?.value || ""));
  },

  // The line's own dose on its 1st, 3rd, 5th… day; the alternate dose on its 2nd, 4th, 6th… day.
  doseOn(dayIndex, inputs, dose) {
    for (const span of inputs.customAlternates || []) {
      if (dayIndex >= span.start && dayIndex < span.start + span.days) {
        return (dayIndex - span.start) % 2 === 1 ? span.dose : dose;
      }
    }
    return dose;
  },
};

const Templates = {
  standardStepIndex(dayIndex, daysPerStep) {
    return Math.floor(dayIndex / daysPerStep);
  },

  totalTaperDays(inputs) {
    if (inputs.useCustomOverride) {
      return inputs.customSegments.reduce(
        (sum, segment) => (segment ? sum + segment.daysPerStep * segment.repeats : sum),
        0
      );
    }
    return inputs.daysPerStep * inputs.totalSteps;
  },

  startedRepeatCount(dayIndex, segmentStartDay, daysPerStep, repeats) {
    if (daysPerStep <= 0 || repeats <= 0) return 0;
    if (dayIndex < segmentStartDay) return 0;
    return Math.min(repeats, Math.floor((dayIndex - segmentStartDay) / daysPerStep) + 1);
  },

  standardDose(dayIndex, inputs) {
    const stepIndex = Templates.standardStepIndex(dayIndex, inputs.daysPerStep);
    const isZeroFinalDoseStop =
      inputs.totalStepsMode !== "discontinuation" &&
      inputs.standardTaperDriver === "finalDose" &&
      inputs.finalDose != null &&
      inputs.finalDose <= 0 &&
      inputs.doseChangePerStep < 0;

    if (isZeroFinalDoseStop) {
      const rawDose = inputs.startingDose + stepIndex * inputs.doseChangePerStep;
      return NumberUtils.clamp(rawDose, inputs.minDoseClamp, inputs.maxDoseClamp);
    }

    if (
      inputs.totalStepsMode !== "discontinuation" &&
      inputs.standardTaperDriver === "finalDose" &&
      inputs.finalDose != null &&
      inputs.totalSteps != null &&
      inputs.totalSteps > 0 &&
      stepIndex >= Math.max(inputs.totalSteps - 1, 0)
    ) {
      return NumberUtils.clamp(inputs.finalDose, inputs.minDoseClamp, inputs.maxDoseClamp);
    }

    const rawDose = inputs.startingDose + stepIndex * inputs.doseChangePerStep;
    return NumberUtils.clamp(rawDose, inputs.minDoseClamp, inputs.maxDoseClamp);
  },

  customDose(dayIndex, inputs) {
    let dose = inputs.startingDose;
    let segmentStartDay = 0;

    for (const segment of inputs.customSegments) {
      if (!segment || segment.repeats <= 0 || segment.daysPerStep <= 0) continue;
      const startedCount = Templates.startedRepeatCount(
        dayIndex,
        segmentStartDay,
        segment.daysPerStep,
        segment.repeats
      );
      dose += startedCount * segment.doseChange;
      segmentStartDay += segment.daysPerStep * segment.repeats;
    }

    return NumberUtils.clamp(Alternates.doseOn(dayIndex, inputs, dose), inputs.minDoseClamp, inputs.maxDoseClamp);
  },

  activeCustomSegment(dayIndex, customSegments) {
    let segmentStartDay = 0;

    for (const segment of customSegments) {
      if (!segment || segment.repeats <= 0 || segment.daysPerStep <= 0) continue;

      const segmentDuration = segment.daysPerStep * segment.repeats;
      if (dayIndex >= segmentStartDay && dayIndex < segmentStartDay + segmentDuration) {
        return segment;
      }

      segmentStartDay += segmentDuration;
    }

    return null;
  },

  doseForDay(dayIndex, inputs) {
    return inputs.useCustomOverride
      ? Templates.customDose(dayIndex, inputs)
      : Templates.standardDose(dayIndex, inputs);
  },
};

const ScheduleLogic = {
  strengthsForDay(dayIndex, inputs) {
    if (!inputs.useCustomOverride) {
      return inputs.strengths;
    }

    const activeSegment = Templates.activeCustomSegment(dayIndex, inputs.customSegments);
    if (!activeSegment) {
      return inputs.strengths;
    }

    return Strengths.filterByKeys(inputs.strengths, activeSegment.allowedStrengthKeys);
  },

  getExactnessWarning(doseMg, allocation) {
    if (NumberUtils.isNearZero(doseMg)) return "";
    return NumberUtils.isNearZero(allocation.finalRemainder) ? "" : Messages.exactDoseWarning();
  },

  buildInstructionParts(doseMg, allocation, warning, dosageForm = "tablet", solutionUnit = "ml") {
    if (NumberUtils.isNearZero(doseMg)) {
      return {
        totalLine: "",
        tabletLines: [],
        warningLine: "",
      };
    }

    return {
      totalLine: `Total = ${Formatters.dose(doseMg)}`,
      // A dose that can't be made exactly never gets a tablet count: a count that
      // doesn't add up to the total would mislead the patient.
      tabletLines: warning ? [] : Strengths.buildTabletLines(allocation.allocations, dosageForm, solutionUnit),
      warningLine: warning || "",
    };
  },

  buildPrintableText(doseMg, allocation, warning, dosageForm = "tablet", solutionUnit = "ml") {
    const instructionParts = ScheduleLogic.buildInstructionParts(
      doseMg,
      allocation,
      warning,
      dosageForm,
      solutionUnit
    );
    return [instructionParts.totalLine, ...instructionParts.tabletLines, instructionParts.warningLine]
      .filter(Boolean)
      .join("\n");
  },

  buildScheduleRow(date, dayIndex, inputs) {
    const doseMg = Templates.doseForDay(dayIndex, inputs);
    const stepIndex = Templates.standardStepIndex(dayIndex, inputs.daysPerStep);
    const strengthsForDay = ScheduleLogic.strengthsForDay(dayIndex, inputs);
    const allocation = inputs.doseOnly ? {allocations:[],finalRemainder:0} : Strengths.allocateDose(doseMg, strengthsForDay, {
      allowPartialTablets: inputs.allowPartialTablets,
    });
    const warning = inputs.doseOnly || inputs.dosageForm === "solution" ? "" : ScheduleLogic.getExactnessWarning(doseMg, allocation);
    const instructionParts = ScheduleLogic.buildInstructionParts(
      doseMg,
      allocation,
      warning,
      inputs.dosageForm,
      inputs.solutionUnit
    );
    const printableText = ScheduleLogic.buildPrintableText(
      doseMg,
      allocation,
      warning,
      inputs.dosageForm,
      inputs.solutionUnit
    );

    return {
      date,
      dayIndex,
      stepIndex,
      doseMg,
      dosageForm: inputs.dosageForm,
      doseOnly: Boolean(inputs.doseOnly),
      strengths: strengthsForDay,
      allocations: allocation.allocations,
      warning,
      instructionParts,
      printableText,
      compactTabletSummary: Strengths.buildCompactSummary(
        allocation.allocations,
        doseMg,
        inputs.dosageForm,
        inputs.solutionUnit
      ),
    };
  },

  generateScheduleRows(inputs) {
    const rows = [];
    const totalDays = Templates.totalTaperDays(inputs);

    for (let dayIndex = 0; dayIndex < totalDays; dayIndex += 1) {
      const date = DateUtils.addDays(inputs.taperStartDate, dayIndex);
      const row = ScheduleLogic.buildScheduleRow(date, dayIndex, inputs);
      if (NumberUtils.isNearZero(row.doseMg)) {
        break;
      }
      rows.push(row);
    }

    return rows;
  },

  generateSummary(inputs, scheduleRows) {
    const totalTaperDays = scheduleRows.length;
    const taperEndDate = scheduleRows.length ? scheduleRows[scheduleRows.length - 1].date : null;

    const totals = scheduleRows.reduce(
      (summary, row) => {
        row.allocations.forEach((allocation) => {
          summary.tabletTotals[allocation.key] += allocation.count;
        });
        summary.totalMgDispensed += row.doseMg;
        summary.warningDays += row.warning ? 1 : 0;
        return summary;
      },
      {
        tabletTotals: { A: 0, B: 0, C: 0 },
        totalMgDispensed: 0,
        warningDays: 0,
      }
    );

    return {
      totalTaperDays,
      taperEndDate,
      lastDailyDose: scheduleRows.length ? scheduleRows[scheduleRows.length - 1].doseMg : null,
      tabletTotals: totals.tabletTotals,
      totalMgDispensed: totals.totalMgDispensed,
      warningDays: totals.warningDays,
    };
  },
};

const CalendarLogic = {
  hasVisibleCalendarDose(row) {
    return Boolean(row) && !NumberUtils.isNearZero(row.doseMg);
  },

  cellHasVisibleMonthDose(cell) {
    return cell.inCurrentMonth && CalendarLogic.hasVisibleCalendarDose(cell.scheduleRow);
  },

  generateCalendarDateCells(monthStart) {
    const gridStart = DateUtils.gridStartDate(monthStart);
    return Array.from({ length: 42 }, (_, index) => DateUtils.addDays(gridStart, index));
  },

  generateMonthlyCalendar(monthStart, scheduleRows) {
    const monthEndExclusive = DateUtils.monthEndExclusive(monthStart);
    const cells = CalendarLogic.generateCalendarDateCells(monthStart);
    const weeks = [];

    for (let weekIndex = 0; weekIndex < 6; weekIndex += 1) {
      const weekCells = cells.slice(weekIndex * 7, weekIndex * 7 + 7).map((date) => {
        const scheduleRow = scheduleRows.find((row) => DateUtils.isSameDate(row.date, date)) || null;
        return {
          date,
          inCurrentMonth: date >= monthStart && date < monthEndExclusive,
          scheduleRow,
        };
      });
      weeks.push(weekCells);
    }

    return { monthStart, monthEndExclusive, weeks };
  },

  monthHasVisibleContent(calendar) {
    return calendar.weeks.flat().some((cell) => CalendarLogic.cellHasVisibleMonthDose(cell));
  },

  generateCalendarRange(inputs, scheduleRows) {
    const taperStartMonth = DateUtils.firstDayOfMonth(inputs.taperStartDate);
    const lastVisibleScheduleRow = [...scheduleRows]
      .reverse()
      .find((row) => CalendarLogic.hasVisibleCalendarDose(row));
    const rangeEndDate = lastVisibleScheduleRow
      ? lastVisibleScheduleRow.date
      : inputs.taperStartDate;
    const taperEndMonth = DateUtils.firstDayOfMonth(rangeEndDate);

    let currentMonth = taperStartMonth;
    const finalMonth = taperEndMonth;
    const months = [];

    while (currentMonth <= finalMonth) {
      months.push(CalendarLogic.generateMonthlyCalendar(currentMonth, scheduleRows));
      currentMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1);
    }

    return months.filter(CalendarLogic.monthHasVisibleContent);
  },
};

const ViewModelFactory = {
  buildTabletSummaryItems(inputs, summary) {
    const tabletItems = [];

    if (inputs.doseOnly || inputs.dosageForm === "solution") {
      return tabletItems;
    }

    if (inputs.tabletStrengthA != null) {
      tabletItems.push({
        label: MedicationTerms.usageLabel(inputs.tabletStrengthA, inputs.dosageForm, inputs.solutionUnit),
        value: Formatters.tabletCount(summary.tabletTotals.A),
        level: "secondary",
      });
    }

    if (inputs.tabletStrengthB != null) {
      tabletItems.push({
        label: MedicationTerms.usageLabel(inputs.tabletStrengthB, inputs.dosageForm, inputs.solutionUnit),
        value: Formatters.tabletCount(summary.tabletTotals.B),
        level: "secondary",
      });
    }

    if (inputs.tabletStrengthC != null) {
      tabletItems.push({
        label: MedicationTerms.usageLabel(inputs.tabletStrengthC, inputs.dosageForm, inputs.solutionUnit),
        value: Formatters.tabletCount(summary.tabletTotals.C),
        level: "secondary",
      });
    }

    return tabletItems;
  },

  buildSummaryItems(inputs, summary, mode) {
    return {
      primary: [
        { label: "Start Date", value: Formatters.date(inputs.taperStartDate), level: "primary" },
        {
          label: "End Date",
          value: summary.taperEndDate ? Formatters.date(summary.taperEndDate) : "-",
          level: "primary",
        },
        { label: "Total Days", value: String(summary.totalTaperDays), level: "primary" },
        {
          label: "Final Daily Dose",
          value: summary.lastDailyDose == null ? "-" : Formatters.dose(summary.lastDailyDose),
          level: "primary",
        },
      ],
      secondary: [
        ...ViewModelFactory.buildTabletSummaryItems(inputs, summary),
        { label: inputs.doseOnly ? "Total Scheduled Dose" : "Total Dispensed", value: Formatters.dose(summary.totalMgDispensed), level: "secondary" },
        {
          label: "Warning Count",
          value: String(summary.warningDays),
          level: "secondary",
          tone: summary.warningDays > 0 ? "warning" : "success",
        },
        { label: "Schedule Type", value: inputs.doseOnly ? mode + " · Dose only" : mode, level: "secondary", badge: true, tone: "neutral" },
      ].filter(item => !inputs.doseOnly || item.label !== "Warning Count"),
    };
  },

  create(inputs, scheduleRows, summary, calendars) {
    const mode = Messages.modeLabel(inputs.useCustomOverride);
    const calendarStatus =
      scheduleRows.length === 0 || calendars.length === 0
        ? APP_CONFIG.messages.noSchedule
        : `Showing ${calendars.length} month${calendars.length === 1 ? "" : "s"} from ${Formatters.monthYear(
            calendars[0].monthStart
          )} through ${Formatters.monthYear(calendars[calendars.length - 1].monthStart)}.`;

    return {
      summaryItems: ViewModelFactory.buildSummaryItems(inputs, summary, mode),
      calendarTitle:
        calendars.length === 0
          ? "Month Calendar"
          : calendars.length > 1
          ? `Month Calendar - ${calendars.length} months`
          : `Month Calendar - ${Formatters.monthYear(calendars[0].monthStart)}`,
      calendarStatus,
      calendars,
      scheduleRows,
      inputs,
    };
  },
};

const DOMRefs = {
  form: document.getElementById("taper-form"),
  formGrid: document.querySelector(".form-grid"),
  generateButton: document.getElementById("generate-button"),
  stickyActionBar: document.getElementById("sticky-action-bar"),
  stickyGenerateButton: document.getElementById("sticky-generate-button"),
  addSegmentRowButton: document.getElementById("add-segment-row"),
  customOverridePanel: document.getElementById("custom-override-panel"),
  customSegmentBody: document.getElementById("custom-segment-body"),
  advancedCalendarPreview: document.getElementById("advanced-calendar-preview"),
  segmentRowTemplate: document.getElementById("segment-row-template"),
  validationSummary: document.getElementById("validation-summary"),
  results: document.getElementById("results"),
  summaryGrid: document.getElementById("summary-grid"),
  printCalendarRoot: document.getElementById("print-calendar-root"),
  calendarTitle: document.getElementById("calendar-title"),
  calendarStatus: document.getElementById("calendar-status"),
  calendarMonths: document.getElementById("calendar-months"),
  calendarList: document.getElementById("calendar-list"),
  tableCard: document.getElementById("table-card"),
  scheduleBody: document.getElementById("schedule-body"),
  printButton: document.getElementById("print-button"),
  printLayoutSelect: document.getElementById("print-layout"),
  stickyPrintButton: document.getElementById("sticky-print-button"),
  stickyPrintLayoutSelect: document.getElementById("sticky-print-layout"),
  mobilePrintButton: document.getElementById("mobile-print-button"),
  mobilePrintLayoutSelect: document.getElementById("mobile-print-layout"),
  loadExampleButton: document.getElementById("load-example-button"),
  configCodeInput: document.getElementById("config-code-input"),
  applyConfigCodeButton: document.getElementById("apply-config-code-button"),
  configCodeStatus: document.getElementById("config-code-status"),
  generatedConfigCode: document.getElementById("generated-config-code"),
  generateConfigCodeButton: document.getElementById("generate-config-code-button"),
  copyConfigCodeButton: document.getElementById("copy-config-code-button"),
  mobileStepCount: document.getElementById("mobile-step-count"),
  mobileStepTitle: document.getElementById("mobile-step-title"),
  mobileStepDescription: document.getElementById("mobile-step-description"),
  mobileStepBackButton: document.getElementById("mobile-step-back"),
  mobileStepNextButton: document.getElementById("mobile-step-next"),
  mobileEditInputsButton: document.getElementById("mobile-edit-inputs-button"),
  calendarViewInputs: [...document.querySelectorAll('input[name="calendarView"]')],
  strengthLabelA: document.getElementById("strength-label-a"),
  strengthLabelB: document.getElementById("strength-label-b"),
  strengthLabelC: document.getElementById("strength-label-c"),
  startingDoseLabel: document.getElementById("starting-dose-label"),
  strengthRowA: document.getElementById("strength-label-a")?.closest("label"),
  strengthRowB: document.getElementById("strength-label-b")?.closest("label"),
  strengthRowC: document.getElementById("strength-label-c")?.closest("label"),
  solutionUnitRow: document.getElementById("solution-unit-row"),
  solutionUnitInput: document.getElementById("solution-unit"),
  solutionUnitButtons: [...document.querySelectorAll("[data-solution-unit]")],
  partialUnitsLabel: document.getElementById("partial-units-label"),
  partialUnitsRow: document.getElementById("partial-units-label")?.closest(".checkbox-row"),
  scheduleStrengthColA: document.getElementById("schedule-strength-col-a"),
  scheduleStrengthColB: document.getElementById("schedule-strength-col-b"),
  scheduleStrengthColC: document.getElementById("schedule-strength-col-c"),
  doseChangeDirectionInput: document.getElementById("dose-change-direction"),
  doseDirectionButtons: [...document.querySelectorAll("[data-dose-direction]")],
  previewModeButtons: [...document.querySelectorAll("[data-preview-mode]")],
  previewModeInput: document.getElementById("preview-mode"),
  taperModeButtons: [...document.querySelectorAll("[data-taper-mode]")],
  useCustomOverrideInput: document.getElementById("use-custom-override"),
  taperModeStrip: document.querySelector(".taper-mode-strip"),
  primaryTaperGroup: document.querySelector(".group-primary-taper"),
  medStartGroup: document.querySelector(".group-med-start"),
  customOverrideFieldset: document.querySelector("#custom-override-panel fieldset"),
  finalDoseInput: document.getElementById("final-dose"),
  totalStepsModeInput: document.getElementById("total-steps-mode"),
  totalStepsDiscontinuationButton: document.getElementById("total-steps-discontinuation"),
  mobileTaperModeHome: document.getElementById("mobile-taper-mode-home"),
  mobileStartingDoseHome: document.getElementById("mobile-starting-dose-home"),
  mobileStartingDoseTarget: document.getElementById("mobile-starting-dose-target"),
  mobileAdvancedTaperTarget: document.getElementById("mobile-advanced-taper-target"),
  mobileAdvancedStartingDoseTarget: document.getElementById("mobile-advanced-starting-dose-target"),
};

const MobileFlow = {
  currentStep: 1,
  steps: [
    {title:"Medication & Start", description:"Enter the medication name, form and start date.", nextLabel:"Next: Taper Setup"},
    {title:"Taper Setup", description:"Set the starting dose, dose changes and durations.", nextLabel:"Next: Strengths"},
    {title:"Medication Strengths", description:"Optionally enter strengths for tablet quantities, or skip for a dose-only calendar.", nextLabel:"Next: Overview & Review"},
    {title:"Overview & Review", description:"Check the plan before generating the calendar.", nextLabel:"Generate Calendar"},
    {title:"Calendar & Print", description:"Review and print the generated calendar.", nextLabel:"Generate Calendar"},
  ],

  isActive() {
    const previewMode = DOMRefs.previewModeInput?.value || "";
    if (previewMode === "guided") return true;
    if (previewMode === "full") return false;
    return window.matchMedia("(max-width: 768px)").matches;
  },

  setStep(step) {
    const normalizedStep = Math.min(Math.max(step, 1), MobileFlow.steps.length);
    MobileFlow.currentStep = normalizedStep;
    document.body.dataset.mobileStep = String(normalizedStep);
    const isActive = MobileFlow.isActive();
    document.body.classList.toggle("mobile-flow-active", isActive);
    document.body.classList.toggle("guided-preview-active", isActive);
    DOMRenderer.syncMobileFlow();
  },

  goToNextStep() {
    if (MobileFlow.currentStep >= MobileFlow.steps.length) return;
    MobileFlow.setStep(MobileFlow.currentStep + 1);
  },

  goToPreviousStep() {
    if (MobileFlow.currentStep <= 1) return;
    MobileFlow.setStep(MobileFlow.currentStep - 1);
  },

  syncForViewport() {
    const isActive = MobileFlow.isActive();
    document.body.classList.toggle("mobile-flow-active", isActive);
    document.body.classList.toggle("guided-preview-active", isActive);

    if (!document.body.dataset.mobileStep) {
      document.body.dataset.mobileStep = String(MobileFlow.currentStep);
    }

    UISetup.syncMobileFieldPlacement();
    DOMRenderer.syncMobileFlow();
  },

  validateCurrentStep() {
    if (MobileFlow.currentStep === 1) {
      const errors = [];
      if (!DOMRefs.form.drugName.value.trim()) {
        errors.push("Medication name is required.");
      }
      if (!InputFactory.parseDate(DOMRefs.form.taperStartDate.value)) {
        errors.push("Taper start date is required.");
      }
      return errors;
    }

    if (MobileFlow.currentStep === 3) {
      const inputs = InputFactory.readNumericInputs();
      if ([inputs.tabletStrengthA,inputs.tabletStrengthB,inputs.tabletStrengthC].every(value=>value==null)) return [];
      const dosageForm = MedicationTerms.normalizeDosageForm(DOMRefs.form.dosageForm.value);
      const strengths = Strengths.create({
        ...inputs,
        dosageForm,
      allowPartialTablets: false,
      solutionUnit: MedicationTerms.normalizeSolutionUnit(DOMRefs.form.solutionUnit?.value),
    });
      const errors = [];

      if (dosageForm !== "solution") {
        if (inputs.tabletStrengthA == null || inputs.tabletStrengthA <= 0) {
          errors.push("Strength A is required and must be greater than 0.");
        }
        if (inputs.tabletStrengthB != null && inputs.tabletStrengthB <= 0) {
          errors.push("Strength B must be greater than 0 if provided.");
        }
        if (inputs.tabletStrengthC != null && inputs.tabletStrengthC <= 0) {
          errors.push("Strength C must be greater than 0 if provided.");
        }

        errors.push(...Strengths.validateOrder(strengths));
      }
      return errors;
    }

    if (MobileFlow.currentStep === 2) {
      return InputFactory.create({skipStrengths:true}).errors;
    }
    if (MobileFlow.currentStep === 4) {
      return InputFactory.create().errors;
    }

    return [];
  },
};

const InexactDoses = {
  // Days whose dose can't be made exactly from the selected strengths.
  describe(rows, inputs) {
    if (!inputs || inputs.doseOnly || inputs.dosageForm === "solution") return null;
    const affected = rows.filter((row) => row.warning);
    if (affected.length === 0) return null;
    const doses = [...new Set(affected.map((row) => row.doseMg))].sort((a, b) => b - a);
    const strengths = (inputs.strengths || []).filter((strength) => strength.value != null).map((strength) => Formatters.dose(strength.value)).join(" + ");
    const doseText = doses.map((dose) => Formatters.dose(dose)).join(", ");
    return {
      days: affected.length,
      canAllowHalves: !inputs.allowPartialTablets,
      message:
        `${doses.length === 1 ? "This dose" : "These doses"} can't be made exactly with ` +
        `${strengths || "the selected strengths"}: ${doseText} (${affected.length} day${affected.length === 1 ? "" : "s"}). ` +
        "On the printed calendar those days show the total dose only, with no tablet count.",
    };
  },

  markup(info, {editLabel = "Edit strengths"} = {}) {
    if (!info) return "";
    return `
      <div class="dose-alert" role="alert">
        <p class="dose-alert-title">Some doses can't be made exactly</p>
        <p>${Html.escape(info.message)}</p>
        <div class="dose-alert-actions">
          ${info.canAllowHalves ? '<button type="button" class="button" data-inexact-action="halves">Allow half tablets</button>' : ""}
          <button type="button" class="button button-secondary" data-inexact-action="strengths">${Html.escape(editLabel)}</button>
        </div>
      </div>`;
  },

  handleAction(action) {
    if (action === "halves") {
      DOMRefs.form.allowPartialTablets.checked = true;
      DOMRefs.form.allowPartialTablets.dispatchEvent(new Event("change", { bubbles: true }));
      if (MobileFlow.isActive() && MobileFlow.currentStep === 4) {
        GuidedReview.render();
      } else {
        AppController.render();
      }
      return;
    }
    if (action === "strengths") {
      if (MobileFlow.isActive()) {
        MobileFlow.setStep(3);
      } else {
        document.querySelector(".group-strengths")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  },
};

const GuidedReview = {
  render() {
    const root = document.getElementById("guided-review");
    if (!root) return;
    root.replaceChildren();
    const add = (tag, text, parent=root) => { const el=document.createElement(tag); el.textContent=text; parent.appendChild(el); return el; };
    add("h3", "Overview & Review");
    const actions=add("div", ""); actions.className="review-actions";
    [[1,"Edit medication & start"],[2,"Edit taper"],[3,"Edit strengths"]].forEach(([step,label])=>{
      const button=add("button",label,actions);button.type="button";button.className="button button-secondary";
      button.addEventListener("click",()=>{UIState.validationRequested=false;UIState.mobileValidationRequested=false;DOMRenderer.renderValidationErrors([]);MobileFlow.setStep(step);});
    });
    const {inputs,errors}=InputFactory.create();
    add("p", DOMRefs.form.drugName.value + " · " + DOMRefs.form.dosageForm.selectedOptions[0].textContent + " · Start: " + DOMRefs.form.taperStartDate.value);
    add("p", "Starting daily dose: " + DOMRefs.form.startingDose.value + (inputs.dosageForm === "solution" ? " " + inputs.solutionUnit : " mg"));
    if(errors.length){ add("p",errors.join(" "));return; }
    add("p", inputs.doseOnly ? "Dose-only calendar: strengths skipped; tablet quantities and allocation checks are not included." : inputs.dosageForm === "solution" ? "Liquid amounts use the selected solution unit." : "Available strengths: " + inputs.strengths.map(strength=>Formatters.dose(strength.value)).join(", "));
    if(inputs.useCustomOverride){
      UISetup.syncCustomSegmentDoseHelpers();
      [...DOMRefs.customSegmentBody.querySelectorAll("tr")].forEach((row,index)=>{
        const fields=UISetup.getCustomRowFields(row), segment=inputs.customSegments[index];
        if(!segment)return;
        const card=add("section","");card.className="review-segment";
        add("h4", index===0?"Starting period":"Segment "+index, card);
        add("p",fields.segmentSequenceEl.textContent,card);
        add("p",segment.daysPerStep+" days per dose · "+segment.repeats+" repeat(s) · "+fields.segmentDateRangeEl.textContent,card);
        if(!inputs.doseOnly && inputs.dosageForm!=="solution"){
          const group=add("fieldset","",card);group.className="review-strengths";add("legend","Strengths to use",group);
          fields.strengthOptions.forEach(option=>{
            const original=option.querySelector(".segment-strength-toggle");if(original.disabled)return;
            const label=add("label","",group);const checkbox=document.createElement("input");checkbox.type="checkbox";checkbox.checked=original.checked;
            checkbox.setAttribute("aria-label", "Segment "+index+": "+option.querySelector(".segment-strength-option-label").textContent);
            label.appendChild(checkbox);add("span",option.querySelector(".segment-strength-option-label").textContent,label);
            checkbox.addEventListener("change",()=>{original.checked=checkbox.checked;original.dataset.userSet="true";GuidedReview.updateTotals(root);});
          });
        }
      });
    } else {
      add("p", "Standard taper: " + Math.abs(inputs.doseChangePerStep) + (inputs.dosageForm==="solution"?" "+inputs.solutionUnit:" mg") + (inputs.doseChangePerStep>0?" increase":" reduction") + " every " + inputs.daysPerStep + " day(s), for " + inputs.totalSteps + " step(s).");
      if (!inputs.doseOnly) add("p", "The standard taper uses the available strengths throughout. Use a multi-step taper for different strength choices by step.");
    }
    const totals=add("p","");totals.id="review-totals";totals.setAttribute("role","status");
    GuidedReview.updateTotals(root);
  },
  updateTotals(root) {
    const target=root.querySelector("#review-totals");if(!target)return;
    const {inputs,errors}=InputFactory.create();if(errors.length){target.textContent=errors.join(" ");return;}
    const rows=ScheduleLogic.generateScheduleRows(inputs);
    const warnings=rows.filter(row=>row.warning).length;
    target.textContent=rows.length+" scheduled days"+(rows.length?" · Final scheduled dose: "+rows[rows.length-1].doseMg+(inputs.dosageForm==="solution"?" "+inputs.solutionUnit:" mg"):"")+(inputs.doseOnly?" · Dose only (no tablet quantities).":" · "+warnings+" day(s) with allocation warnings.");
    root.querySelector(".dose-alert")?.remove();
    const info=InexactDoses.describe(rows,inputs);
    if(info) target.insertAdjacentHTML("afterend",InexactDoses.markup(info));
  },
};

const UIState = {
  mobileValidationRequested: false,
  validationRequested: false,
};

const InputFactory = {
  signedDoseChange(value, direction) {
    if (value == null) return null;
    const magnitude = Math.abs(value);
    return direction === "increase" ? magnitude : -magnitude;
  },

  finalDoseForSteps(startingDose, signedDoseChange, totalSteps) {
    if (startingDose == null || signedDoseChange == null || totalSteps == null || totalSteps < 1) {
      return null;
    }

    let effectiveSteps = totalSteps;

    if (signedDoseChange < 0) {
      const discontinuationSteps = InputFactory.stepsTilDiscontinuation(startingDose, signedDoseChange);
      if (discontinuationSteps != null) {
        effectiveSteps = Math.min(totalSteps, discontinuationSteps);
      }
    }

    const lastStepIndex = Math.max(effectiveSteps - 1, 0);
    return NumberUtils.clamp(
      startingDose + lastStepIndex * signedDoseChange,
      Number(APP_CONFIG.defaults.taper.minDoseClamp),
      Number(APP_CONFIG.defaults.taper.maxDoseClamp)
    );
  },

  stepsTilDiscontinuation(startingDose, signedDoseChange) {
    if (startingDose == null || signedDoseChange == null) return null;
    if (startingDose <= 0) return 0;
    if (signedDoseChange >= 0) return null;
    return Math.ceil(Math.abs(startingDose / signedDoseChange));
  },

  stepsForRequestedFinalDose(startingDose, signedDoseChange, finalDose) {
    if (startingDose == null || signedDoseChange == null || finalDose == null) return null;
    if (signedDoseChange === 0) {
      return finalDose === startingDose ? 1 : null;
    }

    const isReducing = signedDoseChange < 0;
    if (isReducing && finalDose > startingDose) return null;
    if (!isReducing && finalDose < startingDose) return null;

    if (isReducing && finalDose <= 0) {
      return InputFactory.stepsTilDiscontinuation(startingDose, signedDoseChange);
    }

    const doseDistance = Math.abs(finalDose - startingDose);
    return Math.max(1, Math.ceil(doseDistance / Math.abs(signedDoseChange)) + 1);
  },

  stepsForFinalDose(startingDose, signedDoseChange, finalDose) {
    if (startingDose == null || signedDoseChange == null || finalDose == null) return null;
    if (signedDoseChange === 0) return finalDose === startingDose ? 1 : null;
    if (signedDoseChange < 0 && finalDose <= 0) {
      return InputFactory.stepsTilDiscontinuation(startingDose, signedDoseChange);
    }

    const rawSteps = (finalDose - startingDose) / signedDoseChange + 1;
    if (!Number.isFinite(rawSteps)) return null;
    return Math.max(1, Math.round(rawSteps));
  },

  readDateInputs() {
    return {
      taperStartDate: InputFactory.parseDate(DOMRefs.form.taperStartDate.value),
    };
  },

  readNumericInputs() {
    return {
      startingDose: NumberUtils.parseOptionalNumber(DOMRefs.form.startingDose.value),
      doseChangeMagnitude: NumberUtils.parseOptionalNumber(DOMRefs.form.doseChangePerStep.value),
      daysPerStep: NumberUtils.parseOptionalInteger(DOMRefs.form.daysPerStep.value),
      manualTotalSteps: NumberUtils.parseOptionalInteger(DOMRefs.form.totalSteps.value),
      requestedFinalDose: NumberUtils.parseOptionalNumber(DOMRefs.form.finalDose.value),
      tabletStrengthA: NumberUtils.parseOptionalNumber(DOMRefs.form.tabletStrengthA.value),
      tabletStrengthB: NumberUtils.parseOptionalNumber(DOMRefs.form.tabletStrengthB.value),
      tabletStrengthC: NumberUtils.parseOptionalNumber(DOMRefs.form.tabletStrengthC.value),
      minDoseClamp: Number(APP_CONFIG.defaults.taper.minDoseClamp),
      maxDoseClamp: Number(APP_CONFIG.defaults.taper.maxDoseClamp),
    };
  },

  readCustomSegments(errors) {
    return [...DOMRefs.customSegmentBody.querySelectorAll("tr")].map((row, index) => {
      const fields = UISetup.getCustomRowFields(row);
      const doseChangeValue = index === 0 ? "0" : fields.doseChangeInput.value.trim();
      const daysValue = fields.daysPerStepInput.value.trim();
      const repeatsValue = index === 0 ? "1" : fields.repeatsInput.value.trim();
      const allBlank = index === 0
        ? daysValue === ""
        : doseChangeValue === "" && daysValue === "" && repeatsValue === "";

      if (allBlank) return null;

      const segment = {
        doseChange:
          index === 0
            ? 0
            : InputFactory.signedDoseChange(
                NumberUtils.parseOptionalNumber(doseChangeValue),
                UISetup.getCustomSegmentDirection(fields)
              ),
        daysPerStep: daysValue === "" ? 0 : NumberUtils.parseOptionalInteger(daysValue),
        repeats: index === 0 ? 1 : repeatsValue === "" ? 1 : NumberUtils.parseOptionalInteger(repeatsValue),
        allowedStrengthKeys: fields.strengthOptions
          .map((option) => option.querySelector(".segment-strength-toggle"))
          .filter((toggle) => toggle && !toggle.disabled && toggle.checked)
          .map((toggle) => toggle.dataset.strengthKey),
      };

      if (
        segment.doseChange == null ||
        segment.daysPerStep == null ||
        segment.repeats == null
      ) {
        errors.push(`Custom row ${index + 1} must have dose change, days per step, and repeats.`);
        return null;
      }

      errors.push(...Validation.validateCustomSegment(segment, index));
      return segment;
    });
  },

  create({skipStrengths=false} = {}) {
    const errors = [];
    const baseInputs = {
      ...InputFactory.readDateInputs(),
      ...InputFactory.readNumericInputs(),
      useCustomOverride: DOMRefs.useCustomOverrideInput.value === "true",
      allowPartialTablets: DOMRefs.form.allowPartialTablets.checked,
      drugName: (DOMRefs.form.drugName.value || APP_CONFIG.defaults.taper.drugName).trim(),
      dosageForm: MedicationTerms.normalizeDosageForm(DOMRefs.form.dosageForm.value),
      solutionUnit: MedicationTerms.normalizeSolutionUnit(DOMRefs.form.solutionUnit?.value),
      doseChangeDirection: DOMRefs.form.doseChangeDirection.value || APP_CONFIG.defaults.taper.doseChangeDirection,
      totalStepsMode: DOMRefs.form.totalStepsMode.value || APP_CONFIG.defaults.taper.totalStepsMode,
      standardTaperDriver: UISetup.getStandardTaperDriver(),
    };

    baseInputs.doseChangePerStep = InputFactory.signedDoseChange(
      baseInputs.doseChangeMagnitude,
      baseInputs.doseChangeDirection
    );
    baseInputs.totalSteps =
      baseInputs.totalStepsMode === "discontinuation"
        ? InputFactory.stepsTilDiscontinuation(baseInputs.startingDose, baseInputs.doseChangePerStep)
        : baseInputs.standardTaperDriver === "finalDose"
        ? InputFactory.stepsForRequestedFinalDose(
            baseInputs.startingDose,
            baseInputs.doseChangePerStep,
            baseInputs.requestedFinalDose
          )
        : baseInputs.manualTotalSteps;
    baseInputs.finalDose =
      baseInputs.totalStepsMode === "discontinuation"
        ? InputFactory.finalDoseForSteps(
            baseInputs.startingDose,
            baseInputs.doseChangePerStep,
            baseInputs.totalSteps
          )
        : baseInputs.standardTaperDriver === "finalDose"
        ? baseInputs.requestedFinalDose
        : InputFactory.finalDoseForSteps(
            baseInputs.startingDose,
            baseInputs.doseChangePerStep,
            baseInputs.totalSteps
          );

    const customSegments = InputFactory.readCustomSegments(errors);
    const strengths = Strengths.create(baseInputs);
    const inputs = {
      ...baseInputs,
      doseOnly: baseInputs.dosageForm !== "solution" && [baseInputs.tabletStrengthA,baseInputs.tabletStrengthB,baseInputs.tabletStrengthC].every(value=>value==null),
      customSegments,
      customAlternates: Alternates.read(customSegments),
      strengths,
    };

    errors.push(...Validation.validateInputs(inputs, {skipStrengths}));
    return { inputs, errors };
  },

  parseDate(value) {
    if (!value) return null;
    const [year, month, day] = value.split("-").map(Number);
    return year && month && day ? new Date(year, month - 1, day) : null;
  },
};

const DOMBuilders = {
  summaryValueMarkup(item) {
    if (item.badge) {
      return `<span class="summary-value-badge summary-value-badge--${Html.escape(item.tone || "neutral")}">${Html.escape(
        item.value
      )}</span>`;
    }

    return Html.escape(item.value);
  },

  summaryItemMarkup(item) {
    const classes = ["summary-item", `summary-item--${item.level || "secondary"}`];
    if (item.tone) {
      classes.push(`summary-item--${item.tone}`);
    }

    return `
      <dl class="${classes.join(" ")}">
        <dt>${Html.escape(item.label)}</dt>
        <dd>${DOMBuilders.summaryValueMarkup(item)}</dd>
      </dl>
    `;
  },

  summaryMarkup(groups) {
    return `
      <div class="summary-group summary-group--primary">
        ${groups.primary.map(DOMBuilders.summaryItemMarkup).join("")}
      </div>
      <div class="summary-group summary-group--secondary">
        ${groups.secondary.map(DOMBuilders.summaryItemMarkup).join("")}
      </div>
    `;
  },

  calendarCellMarkup(cell) {
    const classes = ["calendar-cell"];
    if (!cell.inCurrentMonth) classes.push("outside-month");
    if (cell.scheduleRow?.warning) classes.push("warning");

    const hasVisibleDose = cell.scheduleRow && !NumberUtils.isNearZero(cell.scheduleRow.doseMg);
    if (hasVisibleDose) classes.push("has-dose");
    const totalLine = hasVisibleDose ? cell.scheduleRow.instructionParts.totalLine : "";
    const tabletLines = hasVisibleDose ? cell.scheduleRow.instructionParts.tabletLines.join("\n") : "";
    const warning = hasVisibleDose ? cell.scheduleRow.instructionParts.warningLine : "";

    return `
      <article class="${classes.join(" ")}">
        <div class="calendar-date">${cell.date.getDate()}</div>
        <div class="calendar-dose">${Html.escape(totalLine)}</div>
        <div class="calendar-combo">${Html.escape(tabletLines)}</div>
        ${warning ? `<div class="calendar-warning">${Html.escape(warning)}</div>` : ""}
      </article>
    `;
  },

  monthMarkup(calendar) {
    const activeDayCount = calendar.weeks.flat().filter(CalendarLogic.cellHasVisibleMonthDose).length;

    return `
      <section class="calendar-month">
        <div class="month-header">
          <h3>${Html.escape(Formatters.monthYear(calendar.monthStart))}</h3>
          <p class="month-meta">${activeDayCount} taper day${activeDayCount === 1 ? "" : "s"} in this month</p>
        </div>
        <div class="month-grid-wrap">
          <div class="month-grid">
            <div class="month-weekdays" aria-hidden="true">
              <div>Sun</div>
              <div>Mon</div>
              <div>Tue</div>
              <div>Wed</div>
              <div>Thu</div>
              <div>Fri</div>
              <div>Sat</div>
            </div>
            <div class="calendar-grid">
              ${calendar.weeks.flat().map(DOMBuilders.calendarCellMarkup).join("")}
            </div>
          </div>
        </div>
      </section>
    `;
  },

  advancedPreviewCellMarkup(cell) {
    const classes = ["advanced-preview-day"];
    if (!cell.inCurrentMonth) classes.push("is-outside-month");

    if (!cell.inCurrentMonth) {
      return `
        <article class="${classes.join(" ")}" aria-hidden="true">
          <div class="advanced-preview-date"></div>
          <div class="advanced-preview-dose"></div>
        </article>
      `;
    }

    const hasVisibleDose = CalendarLogic.hasVisibleCalendarDose(cell.scheduleRow);
    const doseLine = hasVisibleDose ? Formatters.dose(cell.scheduleRow.doseMg) : "";

    return `
      <article class="${classes.join(" ")}" data-date="${cell.date.getFullYear()}-${String(cell.date.getMonth() + 1).padStart(2, "0")}-${String(cell.date.getDate()).padStart(2, "0")}">
        <div class="advanced-preview-date">${cell.date.getDate()}</div>
        <div class="advanced-preview-dose">${Html.escape(doseLine)}</div>
      </article>
    `;
  },

  advancedPreviewMonthMarkup(calendar) {
    return `
      <section class="advanced-preview-month">
        <div class="advanced-preview-month-title">${Html.escape(Formatters.monthYear(calendar.monthStart))}</div>
        <div class="advanced-preview-weekdays" aria-hidden="true">
          <div>Su</div>
          <div>Mo</div>
          <div>Tu</div>
          <div>We</div>
          <div>Th</div>
          <div>Fr</div>
          <div>Sa</div>
        </div>
        <div class="advanced-preview-grid">
          ${calendar.weeks.flat().map(DOMBuilders.advancedPreviewCellMarkup).join("")}
        </div>
      </section>
    `;
  },

  advancedPreviewMarkup(calendars, scheduleRows) {
    const firstDate = scheduleRows[0]?.date || null;
    const lastDate = scheduleRows[scheduleRows.length - 1]?.date || null;
    const rangeLabel =
      firstDate && lastDate ? Formatters.shortDateRange(firstDate, lastDate) : "";

    return `
      <div class="advanced-preview-shell">
        <div class="advanced-preview-header">
          <p class="advanced-preview-kicker">Live Dose Preview</p>
          <h3>Calendar Review</h3>
          <p class="advanced-preview-note">Shows total daily dose only while you build the advanced taper.</p>
          ${
            rangeLabel
              ? `<p class="advanced-preview-range">${Html.escape(rangeLabel)}</p>`
              : ""
          }
        </div>
        <div class="advanced-preview-months">
          ${calendars.map(DOMBuilders.advancedPreviewMonthMarkup).join("")}
        </div>
      </div>
    `;
  },

  listMarkup(scheduleRows) {
    return `
      <div class="calendar-list-grid">
        ${scheduleRows
          .map(
            (row) => {
              const hasVisibleDose = !NumberUtils.isNearZero(row.doseMg);

              return `
              <article class="list-card ${row.warning ? "warning" : ""}">
                <h4>${Html.escape(Formatters.date(row.date))}</h4>
                ${
                  hasVisibleDose
                    ? `<p><strong>Total dose:</strong> ${Html.escape(Formatters.dose(row.doseMg))}</p>
                ${row.doseOnly || row.warning ? "" : `<p><strong>Strength breakdown:</strong><br>${Html.escape(row.compactTabletSummary).replace(
                  /\n/g,
                  "<br>"
                )}</p>`}
                ${row.warning ? `<p><strong>Warning:</strong> ${Html.escape(row.warning)}</p>` : ""}`
                    : ""
                }
              </article>
            `;
            }
          )
          .join("")}
      </div>
    `;
  },

  scheduleTableMarkup(scheduleRows) {
    return scheduleRows
      .map((row) => {
        const warningBadge = row.warning
          ? `<span class="badge badge-warning">${Html.escape(row.warning)}</span>`
          : "";

        const counts = Object.fromEntries(row.allocations.map((item) => [item.key, item.count]));
        const isSolution = row.doseOnly || row.dosageForm === "solution";
        const countCell = (key) => (isSolution ? "" : row.warning ? "—" : Html.escape(Formatters.tabletCount(counts[key] ?? 0)));

        return `
          <tr class="${row.warning ? "row-warning" : ""}">
            <td>${Html.escape(Formatters.date(row.date))}</td>
            <td>${row.dayIndex}</td>
            <td>${row.stepIndex}</td>
            <td>${Html.escape(Formatters.dose(row.doseMg))}</td>
            <td>${countCell("A")}</td>
            <td>${countCell("B")}</td>
            <td>${countCell("C")}</td>
            <td>${warningBadge}</td>
            <td class="pre">${Html.escape(row.printableText)}</td>
          </tr>
        `;
      })
      .join("");
  },

  printCalendarMarkup(calendars) {
    return calendars.map(DOMBuilders.printMonthMarkup).join("");
  },

  printMonthMarkup(calendar) {
    const monthLabel = Formatters.monthYear(calendar.monthStart);
    const weekdayLabels = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const printableWeeks = DOMBuilders.getPrintableWeeks(calendar);
    const printDisclaimer =
      "Professional reference only. Any taper schedule generated by this tool must be reviewed and approved by the responsible clinician before use. Users remain responsible for verifying all doses, durations, and instructions against clinical judgment, product information, local policy, and patient-specific factors.";
    const printableDrugName = MedicationTerms.printableTitle(
      DOMRefs.form?.drugName?.value || APP_CONFIG.defaults.taper.drugName
    );

    return `
      <section class="print-month">
        <div class="print-page">
          <div class="print-header">
            <div class="print-header-left">
              <div class="print-title-block">
                <div>${Html.escape(printableDrugName.toUpperCase())}</div>
                <div>DOSAGE</div>
                <div>CALENDAR</div>
              </div>
              <div class="print-signature-box">
                <div class="print-signature-box-line"></div>
                <div class="print-signature-box-label">Licensed Healthcare Professional Signature</div>
              </div>
            </div>
            <div class="print-label-box">Place Prescription Label Here</div>
          </div>

          <div class="print-calendar-shell" aria-label="${Html.escape(monthLabel)} printable calendar">
            <div class="print-month-banner">${Html.escape(monthLabel)}</div>
            <div class="print-weekday-row">
              ${weekdayLabels
                .map((label) => `<div class="print-weekday-cell">${Html.escape(label)}</div>`)
                .join("")}
            </div>
            <div class="print-calendar-grid">
              ${printableWeeks.flat().map(DOMBuilders.printCalendarCellMarkup).join("")}
            </div>
          </div>

          <div class="print-signoff">
            <div class="print-signature-line"></div>
            <div class="print-signature-label">Licensed Healthcare Professional Signature</div>
          </div>

          <div class="print-disclaimer">
            ${Html.escape(printDisclaimer)}
          </div>
        </div>
      </section>
    `;
  },

  getPrintableWeeks(calendar) {
    const weeks = [...calendar.weeks];

    while (weeks.length > 4) {
      const lastWeek = weeks[weeks.length - 1];
      const hasCurrentMonthDay = lastWeek.some((cell) => cell.inCurrentMonth);
      if (hasCurrentMonthDay) break;
      weeks.pop();
    }

    return weeks;
  },

  printCalendarCellMarkup(cell) {
    const classes = ["print-day-cell"];
    if (!cell.inCurrentMonth) classes.push("is-outside-month");

    return `
      <div class="${classes.join(" ")}">
        <div class="print-date-tab">${Html.escape(DOMBuilders.printDateLabel(cell))}</div>
        <div class="print-day-body">${DOMBuilders.printDayBody(cell)}</div>
      </div>
    `;
  },

  printDateLabel(cell) {
    if (!cell.inCurrentMonth) return "";
    return `${Formatters.monthName(cell.date)} ${cell.date.getDate()}`;
  },

  printDayBody(cell) {
    if (!cell.inCurrentMonth || !cell.scheduleRow || NumberUtils.isNearZero(cell.scheduleRow.doseMg)) {
      return "";
    }

    const hasThreeStrengths = cell.scheduleRow.instructionParts.tabletLines.length >= 3;
    const lines = [
      `<div class="print-dose-line${hasThreeStrengths ? " print-dose-line--dense" : ""}">${Html.escape(
        cell.scheduleRow.instructionParts.totalLine
      )}</div>`,
    ];

    if (cell.scheduleRow.instructionParts.tabletLines.length > 0) {
      lines.push(
        `<div class="print-tablet-line${hasThreeStrengths ? " print-tablet-line--dense" : ""}">${Html.escape(
          cell.scheduleRow.instructionParts.tabletLines.join("\n")
        ).replace(/\n/g, "<br>")}</div>`
      );
    }

    return lines.join("");
  },
};

const DOMRenderer = {
  stickyActionObserver: null,

  renderValidationErrors(errors, forceVisible = false) {
    if (errors.length === 0) {
      DOMRefs.validationSummary.classList.remove("active");
      DOMRefs.validationSummary.innerHTML = "";
      return;
    }

    if (!forceVisible && !UIState.validationRequested) {
      DOMRefs.validationSummary.classList.remove("active");
      DOMRefs.validationSummary.innerHTML = "";
      return;
    }

    if (MobileFlow.isActive() && !forceVisible && !UIState.mobileValidationRequested) {
      DOMRefs.validationSummary.classList.remove("active");
      DOMRefs.validationSummary.innerHTML = "";
      return;
    }

    const hasMissingOrRequiredError = errors.some((error) => {
      const normalized = String(error).toLowerCase();
      return (
        normalized.includes("required") ||
        normalized.includes("must be at least") ||
        normalized.includes("must be greater than 0") ||
        normalized.includes("must be 0 or greater")
      );
    });

    DOMRefs.validationSummary.classList.add("active");
    DOMRefs.validationSummary.innerHTML = `${hasMissingOrRequiredError ? "<strong>Please review the following:</strong>" : ""}<ul>${errors
      .map((error) => `<li>${Html.escape(error)}</li>`)
      .join("")}</ul>`;
  },

  clearResults() {
    DOMRefs.results?.classList.add("is-hidden");
    DOMRefs.summaryGrid.innerHTML = "";
    DOMRefs.printCalendarRoot.innerHTML = "";
    DOMRefs.calendarTitle.textContent = "Month Calendar";
    DOMRefs.calendarStatus.innerHTML = "";
    DOMRefs.calendarMonths.innerHTML = "";
    DOMRefs.calendarList.innerHTML = "";
    DOMRefs.scheduleBody.innerHTML = "";
  },

  setConfigCodeStatus(message = "", tone = "") {
    if (!DOMRefs.configCodeStatus) return;
    DOMRefs.configCodeStatus.textContent = message;
    DOMRefs.configCodeStatus.classList.toggle("is-error", tone === "error");
  },

  render(viewModel) {
    DOMRefs.results?.classList.toggle("is-hidden", viewModel.scheduleRows.length === 0);
    const summaryMarkup = DOMBuilders.summaryMarkup(viewModel.summaryItems);
    const inexact = InexactDoses.describe(viewModel.scheduleRows, viewModel.inputs);
    DOMRefs.summaryGrid.innerHTML = InexactDoses.markup(inexact) + summaryMarkup;
    DOMRefs.calendarTitle.textContent = viewModel.calendarTitle;
    DOMRefs.calendarStatus.textContent = viewModel.calendarStatus;
    DOMRefs.calendarMonths.innerHTML = viewModel.calendars.map(DOMBuilders.monthMarkup).join("");
    DOMRefs.printCalendarRoot.innerHTML = DOMBuilders.printCalendarMarkup(viewModel.calendars);
    DOMRefs.calendarList.innerHTML = DOMBuilders.listMarkup(viewModel.scheduleRows);
    DOMRefs.scheduleBody.innerHTML = DOMBuilders.scheduleTableMarkup(viewModel.scheduleRows);
  },

  syncLayoutControls() {
    const selectedView =
      DOMRefs.calendarViewInputs.find((input) => input.checked)?.value || "calendar";

    DOMRenderer.syncPrintLayout();
    document.body.classList.toggle("printing", false);
    DOMRefs.calendarMonths.classList.toggle("hidden", selectedView === "list");
    DOMRefs.calendarList.classList.toggle("hidden", selectedView === "calendar");
    DOMRefs.tableCard.classList.toggle("hidden", selectedView === "calendar");
  },

  syncPrintLayout() {
    const layout = DOMRefs.printLayoutSelect?.value === "landscape" ? "landscape" : "portrait";
    const pageStyleId = "dynamic-print-page-style";
    let pageStyle = document.getElementById(pageStyleId);

    if (!pageStyle) {
      pageStyle = document.createElement("style");
      pageStyle.id = pageStyleId;
      document.head.appendChild(pageStyle);
    }

    pageStyle.textContent = `@media print { @page { size: letter ${layout}; margin: 0.35in; } }`;
    document.body.classList.toggle("print-layout-landscape", layout === "landscape");
    document.body.classList.toggle("print-layout-portrait", layout !== "landscape");
  },

  syncPrintLayoutControls(source = "main") {
    const selectMap = {
      main: DOMRefs.printLayoutSelect,
      sticky: DOMRefs.stickyPrintLayoutSelect,
      mobile: DOMRefs.mobilePrintLayoutSelect,
      preview: document.getElementById("preview-print-layout"),
    };

    const sourceSelect = selectMap[source] || DOMRefs.printLayoutSelect;
    const sourceValue = sourceSelect?.value || DOMRefs.printLayoutSelect?.value || "landscape";

    Object.values(selectMap).forEach((select) => {
      if (!select) return;
      select.value = sourceValue;
    });

    DOMRenderer.syncPrintLayout();
  },

  syncMobileFlow() {
    if (!DOMRefs.mobileStepCount || !DOMRefs.mobileStepTitle || !DOMRefs.mobileStepDescription) return;

    const isActive = MobileFlow.isActive();
    const currentStep = MobileFlow.steps[MobileFlow.currentStep - 1] || MobileFlow.steps[0];

    UISetup.syncMobileFieldPlacement();

    document.body.classList.toggle("mobile-step-1", isActive && MobileFlow.currentStep === 1);
    document.body.classList.toggle("mobile-step-2", isActive && MobileFlow.currentStep === 2);
    document.body.classList.toggle("mobile-step-3", isActive && MobileFlow.currentStep === 3);
    document.body.classList.toggle("mobile-step-4", isActive && MobileFlow.currentStep === 4);

    document.body.classList.toggle("mobile-step-5", isActive && MobileFlow.currentStep === 5);
    if (isActive && MobileFlow.currentStep === 4) GuidedReview.render();

    const setupStepCount = MobileFlow.steps.length - 1;
    const isSetupStep = MobileFlow.currentStep <= setupStepCount;
    DOMRefs.mobileStepCount.hidden = !isSetupStep;
    DOMRefs.mobileStepCount.textContent = isSetupStep
      ? `Step ${MobileFlow.currentStep} of ${setupStepCount}`
      : "";
    DOMRefs.mobileStepTitle.textContent = currentStep.title;
    DOMRefs.mobileStepDescription.textContent = currentStep.description;

    if (DOMRefs.mobileStepBackButton) {
      DOMRefs.mobileStepBackButton.disabled = MobileFlow.currentStep === 1;
    }

    if (DOMRefs.mobileStepNextButton) {
      DOMRefs.mobileStepNextButton.textContent =
        MobileFlow.currentStep === 4 ? "Generate & View Calendar" : currentStep.nextLabel;
      DOMRefs.mobileStepNextButton.hidden = MobileFlow.currentStep === 5;
    }
  },

  syncStickyActionBarVisibility() {
    if (!DOMRefs.generateButton || !DOMRefs.stickyActionBar) return;

    const buttonRect = DOMRefs.generateButton.getBoundingClientRect();
    const isPastGenerateButton = buttonRect.bottom < 12;

    document.body.classList.toggle("sticky-actions-visible", isPastGenerateButton);
    DOMRefs.stickyActionBar.setAttribute("aria-hidden", String(!isPastGenerateButton));
  },

  initializeStickyActionBar() {
    if (!DOMRefs.generateButton || !DOMRefs.stickyActionBar) return;

    if (DOMRenderer.stickyActionObserver) {
      DOMRenderer.stickyActionObserver.disconnect();
      DOMRenderer.stickyActionObserver = null;
    }

    if (!("IntersectionObserver" in window)) {
      window.addEventListener("scroll", DOMRenderer.syncStickyActionBarVisibility, { passive: true });
      window.addEventListener("resize", DOMRenderer.syncStickyActionBarVisibility);
      DOMRenderer.syncStickyActionBarVisibility();
      return;
    }

    DOMRenderer.stickyActionObserver = new IntersectionObserver(
      ([entry]) => {
        const isPastGenerateButton = !entry.isIntersecting;
        document.body.classList.toggle("sticky-actions-visible", isPastGenerateButton);
        DOMRefs.stickyActionBar.setAttribute("aria-hidden", String(!isPastGenerateButton));
      },
      {
        threshold: 0,
        rootMargin: "-12px 0px 0px 0px",
      }
    );

    DOMRenderer.stickyActionObserver.observe(DOMRefs.generateButton);
  },
};

const UISetup = {
  getStandardTaperDriver() {
    return DOMRefs.form.dataset.standardTaperDriver || APP_CONFIG.defaults.taper.standardTaperDriver;
  },

  setStandardTaperDriver(driver) {
    DOMRefs.form.dataset.standardTaperDriver = driver === "finalDose" ? "finalDose" : "steps";
  },

  syncInputUnitAffixes() {
    if (!DOMRefs.form) return;

    DOMRefs.form.querySelectorAll(".input-with-unit").forEach((wrapper) => {
      const input = wrapper.querySelector("input");
      if (!input) return;

      const hasValue = input.value != null && input.value.trim() !== "";
      wrapper.classList.toggle("has-value", hasValue);
    });
  },

  writeNumericInputValue(input, value) {
    input.value =
      value == null || Number.isNaN(value)
        ? ""
        : Number.isInteger(value)
        ? String(value)
        : value.toFixed(1).replace(/\.0$/, "");

    UISetup.syncInputUnitAffixes();
  },

  syncPreviewModeButtons() {
    const activeMode = DOMRefs.previewModeInput?.value || "guided";

    DOMRefs.previewModeButtons.forEach((button) => {
      const isActive = button.dataset.previewMode === activeMode;
      button.classList.toggle("is-active", isActive);
      button.setAttribute("aria-pressed", String(isActive));
    });
  },

  setPreviewMode(mode) {
    const normalized = mode === "guided" ? "guided" : "full";

    if (DOMRefs.previewModeInput) {
      DOMRefs.previewModeInput.value = normalized;
    }

    if (normalized === "guided" && MobileFlow.currentStep === 5 && DOMRefs.results?.classList.contains("is-hidden")) {
      MobileFlow.currentStep = 1;
    }

    UISetup.syncPreviewModeButtons();
    UISetup.syncCustomOverrideVisibility();
    MobileFlow.syncForViewport();
    DOMRenderer.syncLayoutControls();
    DOMRenderer.syncStickyActionBarVisibility();
  },

  syncDoseChangeDirectionButtons() {
    const activeDirection =
      DOMRefs.doseChangeDirectionInput.value || APP_CONFIG.defaults.taper.doseChangeDirection;

    DOMRefs.doseDirectionButtons.forEach((button) => {
      const isActive = button.dataset.doseDirection === activeDirection;
      button.classList.toggle("is-active", isActive);
      button.setAttribute("aria-pressed", String(isActive));
    });
  },

  syncSolutionUnitButtons() {
    const activeUnit =
      DOMRefs.solutionUnitInput?.value || APP_CONFIG.defaults.taper.solutionUnit;

    DOMRefs.solutionUnitButtons.forEach((button) => {
      const isActive = button.dataset.solutionUnit === activeUnit;
      button.classList.toggle("is-active", isActive);
      button.setAttribute("aria-pressed", String(isActive));
    });
  },

  syncTaperModeButtons() {
    const activeMode = DOMRefs.useCustomOverrideInput.value === "true" ? "advanced" : "standard";

    DOMRefs.taperModeButtons.forEach((button) => {
      const isActive = button.dataset.taperMode === activeMode;
      button.classList.toggle("is-active", isActive);
      button.setAttribute("aria-pressed", String(isActive));
    });
  },

  syncStandardTaperDerivedFields(source = "steps") {
    const startingDose = NumberUtils.parseOptionalNumber(DOMRefs.form.startingDose.value);
    const signedDoseChange = InputFactory.signedDoseChange(
      NumberUtils.parseOptionalNumber(DOMRefs.form.doseChangePerStep.value),
      DOMRefs.doseChangeDirectionInput.value || APP_CONFIG.defaults.taper.doseChangeDirection
    );
    const isDiscontinuationMode =
      (DOMRefs.totalStepsModeInput.value || APP_CONFIG.defaults.taper.totalStepsMode) ===
      "discontinuation";

    const effectiveSource = source === "auto" ? UISetup.getStandardTaperDriver() : source;

    if (isDiscontinuationMode) {
      const discontinuationSteps = InputFactory.stepsTilDiscontinuation(startingDose, signedDoseChange);
      const discontinuationFinalDose = InputFactory.finalDoseForSteps(
        startingDose,
        signedDoseChange,
        discontinuationSteps
      );
      UISetup.writeNumericInputValue(DOMRefs.finalDoseInput, discontinuationFinalDose);
      return;
    }

    if (effectiveSource === "finalDose") {
      const finalDose = NumberUtils.parseOptionalNumber(DOMRefs.finalDoseInput.value);
      const totalSteps = InputFactory.stepsForRequestedFinalDose(
        startingDose,
        signedDoseChange,
        finalDose
      );
      UISetup.writeNumericInputValue(DOMRefs.form.totalSteps, totalSteps);
      return;
    }

    const totalSteps = NumberUtils.parseOptionalInteger(DOMRefs.form.totalSteps.value);
    const finalDose = InputFactory.finalDoseForSteps(startingDose, signedDoseChange, totalSteps);
    UISetup.writeNumericInputValue(DOMRefs.finalDoseInput, finalDose);
  },

  syncTotalStepsMode() {
    const isDiscontinuationMode =
      (DOMRefs.totalStepsModeInput.value || APP_CONFIG.defaults.taper.totalStepsMode) ===
      "discontinuation";

    DOMRefs.totalStepsDiscontinuationButton.classList.toggle("is-active", isDiscontinuationMode);
    DOMRefs.totalStepsDiscontinuationButton.setAttribute(
      "aria-pressed",
      String(isDiscontinuationMode)
    );

    if (isDiscontinuationMode) {
      if (!DOMRefs.form.totalSteps.disabled) {
        DOMRefs.form.totalSteps.dataset.manualValue = DOMRefs.form.totalSteps.value;
      }
      DOMRefs.form.totalSteps.value = "";
      DOMRefs.form.totalSteps.disabled = true;
      UISetup.syncStandardTaperDerivedFields("auto");
      return;
    }

    DOMRefs.form.totalSteps.disabled = false;
    if (DOMRefs.form.totalSteps.value === "" && DOMRefs.form.totalSteps.dataset.manualValue) {
      DOMRefs.form.totalSteps.value = DOMRefs.form.totalSteps.dataset.manualValue;
    }
    UISetup.syncStandardTaperDerivedFields("auto");
  },

  syncMedicationLabels() {
    const dosageForm = MedicationTerms.normalizeDosageForm(DOMRefs.form.dosageForm.value);
    const solutionUnit = MedicationTerms.normalizeSolutionUnit(DOMRefs.solutionUnitInput?.value);
    const allowPartialVisible = dosageForm === "tablet";
    const showSolutionUnit = dosageForm === "solution";
    const showStrengthRows = dosageForm !== "solution";

    DOMRefs.strengthLabelA.textContent = MedicationTerms.strengthLabel("A", dosageForm, solutionUnit);
    DOMRefs.strengthLabelB.textContent = MedicationTerms.strengthLabel("B", dosageForm, solutionUnit);
    DOMRefs.strengthLabelC.textContent = MedicationTerms.strengthLabel("C", dosageForm, solutionUnit);
    DOMRefs.partialUnitsLabel.textContent = MedicationTerms.partialLabel(dosageForm, solutionUnit);
    DOMRefs.scheduleStrengthColA.textContent = MedicationTerms.scheduleColumnLabel("A", dosageForm, solutionUnit);
    DOMRefs.scheduleStrengthColB.textContent = MedicationTerms.scheduleColumnLabel("B", dosageForm, solutionUnit);
    DOMRefs.scheduleStrengthColC.textContent = MedicationTerms.scheduleColumnLabel("C", dosageForm, solutionUnit);

    DOMRefs.strengthRowA.hidden = !showStrengthRows;
    DOMRefs.strengthRowB.hidden = !showStrengthRows;
    DOMRefs.strengthRowC.hidden = !showStrengthRows;

    if (DOMRefs.partialUnitsRow) {
      DOMRefs.partialUnitsRow.hidden = !allowPartialVisible;
    }

    if (DOMRefs.solutionUnitRow) {
      DOMRefs.solutionUnitRow.hidden = !showSolutionUnit;
    }

    if (!allowPartialVisible) {
      DOMRefs.form.allowPartialTablets.checked = false;
    }

    UISetup.syncSolutionUnitButtons();
    UISetup.syncInputUnitAffixes();
    UISetup.syncCustomSegmentStrengthSelectors();
  },

  syncCustomOverrideVisibility() {
    const isVisible = DOMRefs.useCustomOverrideInput.value === "true";
    DOMRefs.customOverridePanel.classList.toggle("is-hidden", !isVisible);
    DOMRefs.customOverridePanel.setAttribute("aria-hidden", String(!isVisible));
    DOMRefs.primaryTaperGroup.classList.toggle("is-hidden", isVisible);
    DOMRefs.formGrid.classList.toggle("is-advanced-mode", isVisible);
    UISetup.syncTaperModeButtons();
    UISetup.syncStartingDosePrompt();
    UISetup.syncMobileFieldPlacement();
    if (!isVisible) {
      UISetup.closeCustomSegmentSettings();
    }
    UISetup.syncAdvancedCalendarPreview();
  },

  syncStartingDosePrompt() {
    if (!DOMRefs.startingDoseLabel) return;
    const isAdvancedMode = DOMRefs.useCustomOverrideInput.value === "true";
    DOMRefs.startingDoseLabel.textContent = isAdvancedMode
      ? "What is the starting dose of the medication?"
      : "Starting Daily Dose (mg)";
  },

  // The starting-dose field may sit inside the Baseline row; move it out before rows are removed.
  rescueStartingDoseField() {
    const startingDoseLabel = DOMRefs.form.startingDose?.closest("label");
    const taperStartDateLabel = DOMRefs.form.taperStartDate?.closest("label");
    if (startingDoseLabel && DOMRefs.customSegmentBody.contains(startingDoseLabel) && taperStartDateLabel) {
      DOMRefs.medStartGroup.insertBefore(startingDoseLabel, taperStartDateLabel);
    }
  },

  syncMobileFieldPlacement() {
    const startingDoseLabel = DOMRefs.form.startingDose?.closest("label");
    const taperStartDateLabel = DOMRefs.form.taperStartDate?.closest("label");

    if (!startingDoseLabel || !DOMRefs.taperModeStrip || !DOMRefs.mobileTaperModeHome) return;

    if (MobileFlow.isActive()) {
      const isAdvancedMode = DOMRefs.useCustomOverrideInput.value === "true";
      const mobileTaperContainer = isAdvancedMode
        ? DOMRefs.mobileAdvancedTaperTarget?.parentElement || DOMRefs.customOverrideFieldset
        : DOMRefs.primaryTaperGroup;
      const mobileStartingDoseAnchor = isAdvancedMode
        ? DOMRefs.mobileAdvancedStartingDoseTarget
        : DOMRefs.mobileStartingDoseTarget;
      const mobileTaperModeAnchor = isAdvancedMode
        ? DOMRefs.mobileAdvancedTaperTarget
        : DOMRefs.mobileStartingDoseTarget;

      // Advanced taper: ask for the starting dose inside the Baseline (starting dose) card.
      const baselineCell = isAdvancedMode
        ? DOMRefs.customSegmentBody.querySelector("tr.is-first-segment .segment-label-cell")
        : null;
      const baselineHead = baselineCell?.querySelector(".segment-card-head");
      if (baselineCell && baselineHead) {
        startingDoseLabel.classList.add("is-in-baseline");
        if (baselineHead.nextElementSibling !== startingDoseLabel) {
          baselineCell.insertBefore(startingDoseLabel, baselineHead.nextSibling);
        }
      } else if (mobileTaperContainer && mobileStartingDoseAnchor) {
        startingDoseLabel.classList.remove("is-in-baseline");
        const desiredStartingDoseSibling = mobileStartingDoseAnchor.nextSibling;
        if (
          startingDoseLabel.parentElement !== mobileTaperContainer ||
          startingDoseLabel.previousElementSibling !== mobileStartingDoseAnchor
        ) {
          mobileTaperContainer.insertBefore(startingDoseLabel, desiredStartingDoseSibling);
        }
      }

      if (mobileTaperContainer) {
        const desiredTaperModeAnchor = mobileTaperModeAnchor || mobileTaperContainer.firstChild;
        if (
          DOMRefs.taperModeStrip.parentElement !== mobileTaperContainer ||
          DOMRefs.taperModeStrip.nextElementSibling !== desiredTaperModeAnchor
        ) {
          mobileTaperContainer.insertBefore(DOMRefs.taperModeStrip, desiredTaperModeAnchor);
        }
      }

      return;
    }

    startingDoseLabel.classList.remove("is-in-baseline");
    if (DOMRefs.mobileStartingDoseHome && taperStartDateLabel) {
      if (
        startingDoseLabel.parentElement !== DOMRefs.medStartGroup ||
        startingDoseLabel.previousElementSibling !== DOMRefs.mobileStartingDoseHome
      ) {
        DOMRefs.medStartGroup.insertBefore(startingDoseLabel, taperStartDateLabel);
      }
    }

    if (
      DOMRefs.taperModeStrip.parentElement !== DOMRefs.mobileTaperModeHome.parentElement ||
      DOMRefs.taperModeStrip.previousElementSibling !== DOMRefs.mobileTaperModeHome
    ) {
      DOMRefs.mobileTaperModeHome.parentElement.insertBefore(
        DOMRefs.taperModeStrip,
        DOMRefs.mobileTaperModeHome.nextSibling
      );
    }
  },

  getCustomRowFields(row) {
    return {
      doseChangeInput: row.querySelector(".segment-dose-change"),
      doseChangeDirectionInput: row.querySelector(".segment-dose-direction"),
      doseChangeDirectionButtons: [...row.querySelectorAll(".segment-direction-button")],
      daysPerStepInput: row.querySelector(".segment-days-per-step"),
      repeatsInput: row.querySelector(".segment-repeats"),
      segmentBadgeEl: row.querySelector(".segment-badge"),
      segmentLabelEl: row.querySelector(".segment-label"),
      segmentDateRangeEl: row.querySelector(".segment-date-range"),
      segmentSequenceEl: row.querySelector(".segment-sequence"),
      segmentSequenceNoteEl: row.querySelector(".segment-sequence-note"),
      segmentGuidanceEl: row.querySelector(".segment-guidance"),
      startDoseEl: row.querySelector(".helper-dose-start"),
      endDoseEl: row.querySelector(".helper-dose-end"),
      settingsButton: row.querySelector(".segment-settings-button"),
      settingsPopover: row.querySelector(".segment-settings-popover"),
      settingsTitle: row.querySelector(".segment-settings-title"),
      settingsEmpty: row.querySelector(".segment-settings-empty"),
      strengthOptions: [...row.querySelectorAll(".segment-strength-option")],
      deleteButton: row.querySelector(".row-delete-button"),
    };
  },

  getCustomSegmentDirection(fields) {
    return fields.doseChangeDirectionInput?.value === "increase" ? "increase" : "reduce";
  },

  setCustomSegmentDirection(fields, direction) {
    const normalized = direction === "increase" ? "increase" : "reduce";

    if (fields.doseChangeDirectionInput) {
      fields.doseChangeDirectionInput.value = normalized;
    }

    fields.doseChangeDirectionButtons.forEach((button) => {
      const isActive = button.dataset.segmentDirection === normalized;
      button.classList.toggle("is-active", isActive);
      button.setAttribute("aria-pressed", String(isActive));
    });
  },

  createCustomSegmentRow() {
    return DOMRefs.segmentRowTemplate.content.firstElementChild.cloneNode(true);
  },

  appendCustomSegmentRow(values = ["", "", ""]) {
    if (DOMRefs.customSegmentBody.querySelectorAll("tr").length >= APP_CONFIG.maxCustomSegmentCount) {
      return false;
    }

    const row = UISetup.createCustomSegmentRow();
    const fields = UISetup.getCustomRowFields(row);

    const rawDoseChangeValue = values[0] ?? "";
    const numericDoseChange = NumberUtils.parseOptionalNumber(rawDoseChangeValue);
    fields.doseChangeInput.value =
      numericDoseChange == null ? rawDoseChangeValue : String(Math.abs(numericDoseChange));
    UISetup.setCustomSegmentDirection(
      fields,
      numericDoseChange != null && numericDoseChange > 0 ? "increase" : "reduce"
    );
    fields.daysPerStepInput.value = values[1] ?? "";
    fields.repeatsInput.value = values[2] ?? "";

    DOMRefs.customSegmentBody.appendChild(row);
    UISetup.syncCustomSegmentStrengthSelectors();
    return true;
  },

  reindexCustomSegmentRows() {
    [...DOMRefs.customSegmentBody.querySelectorAll("tr")].forEach((row, index) => {
      const fields = UISetup.getCustomRowFields(row);
      const isFirstSegment = index === 0;
      const badgeLabel = isFirstSegment ? "Baseline" : `Segment ${index}`;

      fields.segmentLabelEl.textContent = isFirstSegment
        ? "Starting dose"
        : `${Formatters.ordinal(index)} Segment`;
      fields.segmentBadgeEl.textContent = badgeLabel;
      row.classList.toggle("is-first-segment", isFirstSegment);
      fields.segmentGuidanceEl.hidden = !isFirstSegment;
      fields.settingsButton.setAttribute(
        "aria-label",
        `Settings for ${isFirstSegment ? "Starting dose" : `${Formatters.ordinal(index)} Segment`}`
      );
      fields.deleteButton.setAttribute(
        "aria-label",
        `Delete ${isFirstSegment ? "Starting dose" : `${Formatters.ordinal(index)} Segment`}`
      );
      fields.doseChangeInput.name = `customDoseChange${index}`;
      fields.daysPerStepInput.name = `customDaysPerStep${index}`;
      fields.repeatsInput.name = `customRepeats${index}`;
      fields.doseChangeInput.disabled = isFirstSegment;
      fields.repeatsInput.disabled = isFirstSegment;
      fields.doseChangeDirectionButtons.forEach((button) => {
        button.disabled = isFirstSegment;
      });

      if (isFirstSegment) {
        fields.doseChangeInput.value = "0";
        UISetup.setCustomSegmentDirection(fields, "reduce");
        fields.repeatsInput.value = "1";
      }
    });
    if (DOMRefs.medStartGroup) UISetup.syncMobileFieldPlacement();
  },

  syncCustomSegmentStrengthSelectors() {
    const dosageForm = MedicationTerms.normalizeDosageForm(DOMRefs.form.dosageForm.value);
    const solutionUnit = MedicationTerms.normalizeSolutionUnit(DOMRefs.solutionUnitInput?.value);
    const settingsTitle = MedicationTerms.settingsTitle(dosageForm, solutionUnit);
    const strengthValues = {
      A: NumberUtils.parseOptionalNumber(DOMRefs.form.tabletStrengthA.value),
      B: NumberUtils.parseOptionalNumber(DOMRefs.form.tabletStrengthB.value),
      C: NumberUtils.parseOptionalNumber(DOMRefs.form.tabletStrengthC.value),
    };

    [...DOMRefs.customSegmentBody.querySelectorAll("tr")].forEach((row) => {
      const fields = UISetup.getCustomRowFields(row);
      fields.settingsTitle.textContent = settingsTitle;
      fields.settingsButton.hidden = dosageForm === "solution";
      let visibleOptionCount = 0;

      fields.strengthOptions.forEach((option) => {
        const checkbox = option.querySelector(".segment-strength-toggle");
        const label = option.querySelector(".segment-strength-option-label");
        const strengthKey = option.dataset.strengthKey;
        const strengthValue = strengthValues[strengthKey];
        const hasStrength = strengthValue != null;

        option.classList.toggle("is-hidden", !hasStrength);
        checkbox.disabled = !hasStrength;

        if (!hasStrength) {
          checkbox.checked = false;
          label.textContent = "";
          return;
        }

        label.textContent = Formatters.dose(strengthValue);
        visibleOptionCount += 1;

        if (!checkbox.dataset.userSet) {
          checkbox.checked = true;
        }
      });

      fields.settingsEmpty.hidden = visibleOptionCount > 0;
    });
  },

  closeCustomSegmentSettings(exceptRow = null) {
    [...DOMRefs.customSegmentBody.querySelectorAll("tr")].forEach((row) => {
      if (exceptRow && row === exceptRow) return;
      const fields = UISetup.getCustomRowFields(row);
      fields.settingsPopover.hidden = true;
      fields.settingsButton.classList.remove("is-active");
      fields.settingsButton.setAttribute("aria-expanded", "false");
    });
  },

  syncCustomSegmentDoseHelpers() {
    const startingDose = NumberUtils.parseOptionalNumber(DOMRefs.form.startingDose.value);
    const taperStartDate = InputFactory.parseDate(DOMRefs.form.taperStartDate.value);
    const rows = [...DOMRefs.customSegmentBody.querySelectorAll("tr")];

    if (startingDose == null) {
      rows.forEach((row) => {
        const fields = UISetup.getCustomRowFields(row);
        fields.startDoseEl.textContent = "";
        fields.endDoseEl.textContent = "";
        fields.segmentDateRangeEl.textContent = "";
        fields.segmentSequenceEl.textContent = "";
        fields.segmentSequenceNoteEl.textContent = "";
      });
      UISetup.syncAdvancedCalendarPreview();
      return;
    }

    let runningDose = NumberUtils.clamp(
      startingDose,
      Number(APP_CONFIG.defaults.taper.minDoseClamp),
      Number(APP_CONFIG.defaults.taper.maxDoseClamp)
    );
    let segmentStartDate = taperStartDate ? DateUtils.normalize(taperStartDate) : null;
    let timelineIsValid = Boolean(segmentStartDate);

    rows.forEach((row) => {
      const fields = UISetup.getCustomRowFields(row);
      const isFirstSegment = row.classList.contains("is-first-segment");
      const doseChange = isFirstSegment
        ? 0
        : InputFactory.signedDoseChange(
            NumberUtils.parseOptionalNumber(fields.doseChangeInput.value.trim()),
            UISetup.getCustomSegmentDirection(fields)
          );
      const repeatsValue = isFirstSegment ? "1" : fields.repeatsInput.value.trim();
      const repeats = isFirstSegment ? 1 : repeatsValue === "" ? 1 : NumberUtils.parseOptionalInteger(repeatsValue);

      if (doseChange == null || repeats == null) {
        fields.startDoseEl.textContent = "";
        fields.endDoseEl.textContent = "";
        fields.segmentDateRangeEl.textContent = "";
        fields.segmentSequenceEl.textContent = "";
        fields.segmentSequenceNoteEl.textContent = "";
        timelineIsValid = false;
        return;
      }

      const startDose = runningDose;
      const endDose = NumberUtils.clamp(
        startDose + doseChange * repeats,
        Number(APP_CONFIG.defaults.taper.minDoseClamp),
        Number(APP_CONFIG.defaults.taper.maxDoseClamp)
      );

      fields.startDoseEl.textContent = Formatters.dose(startDose);
      fields.endDoseEl.textContent = Formatters.dose(endDose);
      const durationDays = (NumberUtils.parseOptionalInteger(fields.daysPerStepInput.value.trim()) || 0) * repeats;

      if (isFirstSegment) {
        fields.segmentSequenceEl.textContent = startDose == null ? "" : Formatters.dose(startDose);
        fields.segmentSequenceNoteEl.textContent =
          durationDays > 0 ? `Continue for ${durationDays} day${durationDays === 1 ? "" : "s"}` : "";
      } else {
        const previewDoses = [startDose];
        let previewDose = startDose;
        for (let repeatIndex = 0; repeatIndex < repeats; repeatIndex += 1) {
          if (previewDose <= 0 && doseChange <= 0) break;
          previewDose = NumberUtils.clamp(
            previewDose + doseChange,
            Number(APP_CONFIG.defaults.taper.minDoseClamp),
            Number(APP_CONFIG.defaults.taper.maxDoseClamp)
          );
          previewDoses.push(previewDose);
        }

        const sequenceLines = [];
        for (let startIndex = 0; startIndex < Math.max(1, previewDoses.length - 1); startIndex += 3) {
          const lineDoses = previewDoses.slice(startIndex, startIndex + 4);
          const continues = startIndex + 4 < previewDoses.length;
          sequenceLines.push(
            `${startIndex > 0 ? "..." : ""}${lineDoses.map((dose) => Formatters.dose(dose)).join(" \u2192 ")}${continues ? "..." : ""}`
          );
        }

        fields.segmentSequenceEl.textContent = sequenceLines.join("\n");
        const directionLabel = doseChange < 0 ? "Reduce by" : doseChange > 0 ? "Increase by" : "Hold";
        const amountLabel =
          doseChange === 0 ? "No dose change" : `${directionLabel} ${Formatters.dose(Math.abs(doseChange))}`;
        const cadenceLabel =
          durationDays > 0
            ? `${amountLabel} every ${NumberUtils.parseOptionalInteger(fields.daysPerStepInput.value.trim()) || 0} day${
                (NumberUtils.parseOptionalInteger(fields.daysPerStepInput.value.trim()) || 0) === 1 ? "" : "s"
              }`
            : amountLabel;
        const repeatsLabel = repeats > 1 ? ` across ${repeats} repeats` : "";
        fields.segmentSequenceNoteEl.textContent = `${cadenceLabel}${repeatsLabel}`;
      }

      if (timelineIsValid && durationDays > 0) {
        const segmentEndDate = DateUtils.addDays(segmentStartDate, durationDays - 1);
        fields.segmentDateRangeEl.textContent = Formatters.shortDateRange(segmentStartDate, segmentEndDate);
        segmentStartDate = DateUtils.addDays(segmentEndDate, 1);
      } else {
        fields.segmentDateRangeEl.textContent = "";
        timelineIsValid = false;
      }

      runningDose = endDose;
    });

    UISetup.syncAdvancedCalendarPreview();
  },

  renderAdvancedCalendarPreviewPlaceholder(message) {
    if (!DOMRefs.advancedCalendarPreview) return;

    DOMRefs.advancedCalendarPreview.innerHTML = `
      <div class="advanced-preview-shell advanced-preview-shell--placeholder">
        <div class="advanced-preview-header">
          <p class="advanced-preview-kicker">Live Dose Preview</p>
          <h3>Calendar Review</h3>
          <p class="advanced-preview-note">${Html.escape(message)}</p>
        </div>
      </div>
    `;
  },

  buildAdvancedPreviewInputs() {
    const taperStartDate = InputFactory.parseDate(DOMRefs.form.taperStartDate.value);
    const startingDose = NumberUtils.parseOptionalNumber(DOMRefs.form.startingDose.value);
    const allSegments = InputFactory.readCustomSegments([]);
    const customSegments = allSegments.filter(Boolean);

    if (!taperStartDate || startingDose == null || customSegments.length === 0) {
      return null;
    }

    return {
      taperStartDate,
      startingDose,
      customSegments,
      customAlternates: Alternates.read(allSegments),
      useCustomOverride: true,
      minDoseClamp: Number(APP_CONFIG.defaults.taper.minDoseClamp),
      maxDoseClamp: Number(APP_CONFIG.defaults.taper.maxDoseClamp),
    };
  },

  syncAdvancedCalendarPreview() {
    if (!DOMRefs.advancedCalendarPreview) return;

    const isAdvancedMode = DOMRefs.useCustomOverrideInput.value === "true";
    DOMRefs.advancedCalendarPreview.classList.toggle("is-hidden", !isAdvancedMode);

    if (!isAdvancedMode) {
      DOMRefs.advancedCalendarPreview.innerHTML = "";
      return;
    }

    const previewInputs = UISetup.buildAdvancedPreviewInputs();
    if (!previewInputs) {
      UISetup.renderAdvancedCalendarPreviewPlaceholder(
        "Add the taper start date, starting dose, and at least one complete segment to see the live calendar."
      );
      return;
    }

    const totalDays = Templates.totalTaperDays(previewInputs);
    if (!totalDays) {
      UISetup.renderAdvancedCalendarPreviewPlaceholder(
        "Give the starting dose or a later segment at least one active day to preview the taper."
      );
      return;
    }

    const previewRows = [];
    for (let dayIndex = 0; dayIndex < totalDays; dayIndex += 1) {
      const date = DateUtils.addDays(previewInputs.taperStartDate, dayIndex);
      const doseMg = Templates.customDose(dayIndex, previewInputs);

      if (NumberUtils.isNearZero(doseMg)) {
        break;
      }

      previewRows.push({ date, doseMg });
    }

    if (previewRows.length === 0) {
      UISetup.renderAdvancedCalendarPreviewPlaceholder(
        "The preview will appear once the taper includes at least one non-zero day."
      );
      return;
    }

    const calendars = CalendarLogic.generateCalendarRange(previewInputs, previewRows);
    DOMRefs.advancedCalendarPreview.innerHTML = DOMBuilders.advancedPreviewMarkup(
      calendars,
      previewRows
    );
  },

  rebuildCustomSegmentRows(valuesList = []) {
    UISetup.rescueStartingDoseField();
    DOMRefs.customSegmentBody.innerHTML = "";

    valuesList.slice(0, APP_CONFIG.maxCustomSegmentCount).forEach((values) => UISetup.appendCustomSegmentRow(values));

    if (valuesList.length === 0) {
      for (
        let index = 0;
        index < Math.min(APP_CONFIG.defaultCustomSegmentCount, APP_CONFIG.maxCustomSegmentCount);
        index += 1
      ) {
        UISetup.appendCustomSegmentRow();
      }
    }

    UISetup.reindexCustomSegmentRows();
    UISetup.syncCustomSegmentDoseHelpers();
    UISetup.syncCustomSegmentControls();
  },

  syncCustomSegmentControls() {
    const rowCount = DOMRefs.customSegmentBody.querySelectorAll("tr").length;
    DOMRefs.addSegmentRowButton.disabled = rowCount >= APP_CONFIG.maxCustomSegmentCount;
  },

  applyFormDefaults(taperDefaults, customSegments = []) {
    const now = new Date();
    DOMRefs.form.taperStartDate.value = DateUtils.toDateInputValue(now);
    DOMRefs.form.totalSteps.dataset.manualValue = "";
    UISetup.setStandardTaperDriver(taperDefaults.standardTaperDriver);

    Object.entries(taperDefaults).forEach(([key, value]) => {
      if (DOMRefs.form[key]) {
        if (DOMRefs.form[key].type === "checkbox") {
          DOMRefs.form[key].checked = Boolean(value);
          return;
        }
        DOMRefs.form[key].value = value;
      }
    });

      UISetup.rebuildCustomSegmentRows(customSegments);
      UISetup.syncDoseChangeDirectionButtons();
      UISetup.syncPreviewModeButtons();
      UISetup.syncTotalStepsMode();
      UISetup.syncStandardTaperDerivedFields("steps");
      UISetup.syncTaperModeButtons();
      UISetup.syncStartingDosePrompt();
      UISetup.syncMedicationLabels();
      UISetup.syncCustomOverrideVisibility();
      UISetup.syncInputUnitAffixes();
    },

  applyImportedConfiguration(state) {
    const normalized = ConfigCode.normalizeImportedState(state);

    DOMRefs.printLayoutSelect.value = normalized.printLayout;
    DOMRefs.stickyPrintLayoutSelect.value = normalized.printLayout;
    DOMRenderer.syncPrintLayoutControls("main");

    UISetup.applyFormDefaults(normalized.form, []);

    DOMRefs.useCustomOverrideInput.value = normalized.form.useCustomOverride === "true" ? "true" : "false";
    UISetup.setStandardTaperDriver(normalized.form.standardTaperDriver);

    const importedSegments = normalized.customSegments.map((segment, index) => [
      index === 0 ? "0" : segment?.doseChange ?? "",
      segment?.daysPerStep ?? "",
      index === 0 ? "1" : segment?.repeats ?? "",
    ]);

    UISetup.rebuildCustomSegmentRows(importedSegments);

    [...DOMRefs.customSegmentBody.querySelectorAll("tr")].forEach((row, index) => {
      const importedSegment = normalized.customSegments[index];
      if (!importedSegment) return;

      const fields = UISetup.getCustomRowFields(row);
      fields.strengthOptions.forEach((option) => {
        const toggle = option.querySelector(".segment-strength-toggle");
        if (!toggle || toggle.disabled) return;

        if (Array.isArray(importedSegment.allowedStrengthKeys)) {
          toggle.checked = importedSegment.allowedStrengthKeys.includes(toggle.dataset.strengthKey);
          toggle.dataset.userSet = "true";
        }
      });
    });

    UISetup.syncDoseChangeDirectionButtons();
    UISetup.syncMedicationLabels();
    UISetup.syncTotalStepsMode();
    UISetup.syncCustomOverrideVisibility();
    UISetup.syncCustomSegmentDoseHelpers();
    UISetup.syncCustomSegmentControls();
    UISetup.syncStandardTaperDerivedFields("auto");
  },

  applyDefaults() {
    UISetup.applyFormDefaults(APP_CONFIG.defaults.taper, []);
  },

  loadExample() {
    UISetup.applyFormDefaults(APP_CONFIG.defaults.exampleTaper, APP_CONFIG.defaults.exampleCustomSegments);
  },
};

const AppController = {
  initialize() {
      UISetup.applyDefaults();
      UISetup.setPreviewMode("guided");
      MobileFlow.syncForViewport();
      DOMRefs.form.addEventListener("submit", AppController.handleGenerate);
      document.getElementById("skip-strengths")?.addEventListener("click", AppController.handleSkipStrengths);
      DOMRefs.form.addEventListener("reset", AppController.handleReset);
      DOMRefs.previewModeButtons.forEach((button) =>
        button.addEventListener("click", AppController.handlePreviewModeClick)
      );
      DOMRefs.taperModeButtons.forEach((button) =>
        button.addEventListener("click", AppController.handleTaperModeClick)
      );
      DOMRefs.form.dosageForm.addEventListener("change", UISetup.syncMedicationLabels);
      DOMRefs.solutionUnitButtons.forEach((button) =>
        button.addEventListener("click", AppController.handleSolutionUnitClick)
      );
    DOMRefs.doseDirectionButtons.forEach((button) =>
      button.addEventListener("click", AppController.handleDoseDirectionClick)
    );
    DOMRefs.totalStepsDiscontinuationButton.addEventListener(
      "click",
      AppController.handleTotalStepsModeToggle
    );
      DOMRefs.loadExampleButton.addEventListener("click", AppController.handleLoadExample);
      DOMRefs.generateConfigCodeButton.addEventListener("click", AppController.handleGenerateConfigCode);
      DOMRefs.copyConfigCodeButton.addEventListener("click", AppController.handleCopyConfigCode);
      DOMRefs.applyConfigCodeButton.addEventListener("click", AppController.handleApplyConfigCode);
      DOMRefs.configCodeInput.addEventListener("keydown", AppController.handleConfigCodeKeydown);
      DOMRefs.printLayoutSelect.addEventListener("change", () => DOMRenderer.syncPrintLayoutControls("main"));
      DOMRefs.stickyPrintLayoutSelect.addEventListener("change", () =>
          DOMRenderer.syncPrintLayoutControls("sticky")
      );
      DOMRefs.mobilePrintLayoutSelect?.addEventListener("change", () =>
        DOMRenderer.syncPrintLayoutControls("mobile")
      );
      DOMRefs.form.taperStartDate.addEventListener("input", UISetup.syncCustomSegmentDoseHelpers);
      DOMRefs.form.taperStartDate.addEventListener("change", UISetup.syncCustomSegmentDoseHelpers);
      DOMRefs.form.startingDose.addEventListener("input", UISetup.syncCustomSegmentDoseHelpers);
      DOMRefs.form.startingDose.addEventListener("input", () => UISetup.syncStandardTaperDerivedFields("auto"));
      DOMRefs.form.tabletStrengthA.addEventListener("input", UISetup.syncCustomSegmentStrengthSelectors);
      DOMRefs.form.tabletStrengthB.addEventListener("input", UISetup.syncCustomSegmentStrengthSelectors);
      DOMRefs.form.tabletStrengthC.addEventListener("input", UISetup.syncCustomSegmentStrengthSelectors);
      DOMRefs.form.addEventListener("input", UISetup.syncInputUnitAffixes);
      DOMRefs.form.addEventListener("change", UISetup.syncInputUnitAffixes);
      DOMRefs.form.addEventListener("wheel", AppController.handleNumberInputWheel, { capture: true });
      DOMRefs.form.doseChangePerStep.addEventListener("input", () => UISetup.syncStandardTaperDerivedFields("auto"));
      DOMRefs.form.totalSteps.addEventListener("input", AppController.handleTotalStepsInput);
      DOMRefs.finalDoseInput.addEventListener("input", AppController.handleFinalDoseInput);
      DOMRefs.customSegmentBody.addEventListener("input", UISetup.syncCustomSegmentDoseHelpers);
      DOMRefs.customSegmentBody.addEventListener("click", AppController.handleCustomSegmentRowClick);
      DOMRefs.customSegmentBody.addEventListener("change", AppController.handleCustomSegmentSettingsChange);
      DOMRefs.addSegmentRowButton.addEventListener("click", AppController.handleAddCustomRow);
      DOMRefs.printButton.addEventListener("click", AppController.handlePrint);
      DOMRefs.stickyPrintButton.addEventListener("click", AppController.handlePrint);
      DOMRefs.mobilePrintButton?.addEventListener("click", AppController.handlePrint);
      DOMRefs.mobileStepBackButton?.addEventListener("click", AppController.handleMobileStepBack);
      DOMRefs.mobileStepNextButton?.addEventListener("click", AppController.handleMobileStepNext);
      DOMRefs.mobileEditInputsButton?.addEventListener("click", AppController.handleMobileEditInputs);
      DOMRefs.calendarViewInputs.forEach((input) =>
          input.addEventListener("change", DOMRenderer.syncLayoutControls)
      );
      document.addEventListener("click", AppController.handleDocumentClick);
      window.addEventListener("beforeprint", () => document.body.classList.add("printing"));
      window.addEventListener("afterprint", () => document.body.classList.remove("printing"));
      window.addEventListener("resize", MobileFlow.syncForViewport);
      DOMRenderer.syncPrintLayoutControls("main");
      DOMRenderer.initializeStickyActionBar();
      AppController.render();
    },

  handleGenerate(event) {
    event.preventDefault();
    if (MobileFlow.isActive() && MobileFlow.currentStep < 4) {
      AppController.handleMobileStepNext();
      return;
    }

    UIState.validationRequested = true;
    UIState.mobileValidationRequested = MobileFlow.isActive();
    const success = AppController.render();
    if (success && MobileFlow.isActive()) {
      UIState.validationRequested = false;
      UIState.mobileValidationRequested = false;
      MobileFlow.setStep(5);
    }
  },

  handleReset() {
    window.setTimeout(() => {
      UIState.validationRequested = false;
      UIState.mobileValidationRequested = false;
      UISetup.applyDefaults();
      AppController.render();
      MobileFlow.setStep(1);
    }, 0);
  },

  handleLoadExample() {
    UIState.validationRequested = false;
    UIState.mobileValidationRequested = false;
    UISetup.loadExample();
    AppController.render();
    if (MobileFlow.isActive()) {
      MobileFlow.setStep(1);
    }
  },

  handleGenerateConfigCode() {
    try {
      const code = ConfigCode.encode(ConfigCode.captureCurrentState());
      DOMRefs.generatedConfigCode.value = code;
      DOMRenderer.setConfigCodeStatus("Configuration code generated.");
    } catch (error) {
      DOMRenderer.setConfigCodeStatus("Unable to generate configuration code.", "error");
    }
  },

  async handleCopyConfigCode() {
    const code = DOMRefs.generatedConfigCode.value.trim();
    if (!code) {
      DOMRenderer.setConfigCodeStatus("Generate a configuration code first.", "error");
      return;
    }

    try {
      await navigator.clipboard.writeText(code);
      DOMRenderer.setConfigCodeStatus("Configuration code copied.");
    } catch (error) {
      DOMRenderer.setConfigCodeStatus("Unable to copy configuration code.", "error");
    }
  },

  handleApplyConfigCode() {
    const code = DOMRefs.configCodeInput.value.trim();
    if (!code) {
      DOMRenderer.setConfigCodeStatus("Paste a configuration code first.", "error");
      return;
    }

    try {
      const state = ConfigCode.decode(code);
      UIState.validationRequested = false;
      UIState.mobileValidationRequested = false;
      UISetup.applyImportedConfiguration(state);
      DOMRenderer.setConfigCodeStatus("Configuration code applied.");
      AppController.render();
      if (MobileFlow.isActive()) {
        MobileFlow.setStep(1);
      }
    } catch (error) {
      DOMRenderer.setConfigCodeStatus("That configuration code could not be loaded.", "error");
    }
  },

  handleMobileStepBack() {
    UIState.validationRequested = false;
    UIState.mobileValidationRequested = false;
    DOMRenderer.renderValidationErrors([]);
    MobileFlow.goToPreviousStep();
  },

  handleMobileStepNext() {
    const stepErrors = MobileFlow.validateCurrentStep();
    if (stepErrors.length > 0) {
      UIState.validationRequested = true;
      UIState.mobileValidationRequested = true;
      DOMRenderer.renderValidationErrors(stepErrors, true);
      return;
    }

    UIState.validationRequested = false;
    UIState.mobileValidationRequested = false;
    DOMRenderer.renderValidationErrors([]);

    if (MobileFlow.currentStep < 4) {
      MobileFlow.goToNextStep();
      return;
    }

    UIState.mobileValidationRequested = true;
    DOMRefs.form.requestSubmit();
  },

  handleSkipStrengths() {
    ["tabletStrengthA","tabletStrengthB","tabletStrengthC"].forEach(key=>{DOMRefs.form[key].value="";});
    UISetup.syncCustomSegmentStrengthSelectors();
    UIState.validationRequested=false;UIState.mobileValidationRequested=false;
    AppController.render();
    if(MobileFlow.isActive())MobileFlow.setStep(4);
  },

  handleMobileEditInputs() {
    UIState.validationRequested = false;
    UIState.mobileValidationRequested = false;
    DOMRenderer.renderValidationErrors([]);
    MobileFlow.setStep(4);
  },

  handleConfigCodeKeydown(event) {
    if (event.key !== "Enter") return;
    event.preventDefault();
    AppController.handleApplyConfigCode();
  },

  handleNumberInputWheel(event) {
    const numberInput = event.target.closest('input[type="number"]');
    if (!numberInput) return;

    if (document.activeElement === numberInput) {
      numberInput.blur();
    }
  },

  handleAddCustomRow() {
    const added = UISetup.appendCustomSegmentRow();
    if (!added) return;
    UISetup.reindexCustomSegmentRows();
    UISetup.syncCustomSegmentDoseHelpers();
    UISetup.syncCustomSegmentControls();
  },

    handleDoseDirectionClick(event) {
      const direction = event.currentTarget.dataset.doseDirection;
      if (!direction) return;

      DOMRefs.doseChangeDirectionInput.value = direction;
      UISetup.syncDoseChangeDirectionButtons();
      UISetup.syncStandardTaperDerivedFields("auto");
    },

    handleTaperModeClick(event) {
      const mode = event.currentTarget.dataset.taperMode === "advanced" ? "true" : "false";
      DOMRefs.useCustomOverrideInput.value = mode;
      UISetup.syncCustomOverrideVisibility();
    },

    handleSolutionUnitClick(event) {
      const unit = event.currentTarget.dataset.solutionUnit === "drop" ? "drop" : "ml";
      DOMRefs.solutionUnitInput.value = unit;
      UISetup.syncMedicationLabels();
    },

    handlePreviewModeClick(event) {
      const mode = event.currentTarget.dataset.previewMode === "guided" ? "guided" : "full";
      UISetup.setPreviewMode(mode);
    },

    handleTotalStepsInput() {
      UISetup.setStandardTaperDriver("steps");
      UISetup.syncStandardTaperDerivedFields("steps");
    },

    handleTotalStepsModeToggle() {
      DOMRefs.totalStepsModeInput.value =
        DOMRefs.totalStepsModeInput.value === "discontinuation" ? "manual" : "discontinuation";
      UISetup.syncTotalStepsMode();
    },

    handleFinalDoseInput() {
      UISetup.setStandardTaperDriver("finalDose");
      if (DOMRefs.totalStepsModeInput.value === "discontinuation") {
        DOMRefs.totalStepsModeInput.value = "manual";
        UISetup.syncTotalStepsMode();
      }

    UISetup.syncStandardTaperDerivedFields("finalDose");
  },

  handleCustomSegmentRowClick(event) {
    const directionButton = event.target.closest(".segment-direction-button");
    if (directionButton) {
      const row = directionButton.closest("tr");
      const fields = UISetup.getCustomRowFields(row);
      if (directionButton.disabled) return;
      UISetup.setCustomSegmentDirection(fields, directionButton.dataset.segmentDirection);
      UISetup.syncCustomSegmentDoseHelpers();
      return;
    }

    const settingsButton = event.target.closest(".segment-settings-button");
    if (settingsButton) {
      const row = settingsButton.closest("tr");
      const fields = UISetup.getCustomRowFields(row);
      const shouldOpen = fields.settingsPopover.hidden;

      UISetup.closeCustomSegmentSettings(shouldOpen ? row : null);
      fields.settingsPopover.hidden = !shouldOpen;
      fields.settingsButton.classList.toggle("is-active", shouldOpen);
      fields.settingsButton.setAttribute("aria-expanded", String(shouldOpen));
      return;
    }

    const deleteButton = event.target.closest(".row-delete-button");
    if (!deleteButton) return;

    UISetup.rescueStartingDoseField();
    deleteButton.closest("tr")?.remove();
    UISetup.reindexCustomSegmentRows();
    UISetup.syncCustomSegmentDoseHelpers();
    UISetup.syncCustomSegmentControls();
    UISetup.closeCustomSegmentSettings();
  },

  handleCustomSegmentSettingsChange(event) {
    const toggle = event.target.closest(".segment-strength-toggle");
    if (!toggle) return;
    toggle.dataset.userSet = "true";
  },

  handleDocumentClick(event) {
    if (event.target.closest(".row-action-cell")) return;
    UISetup.closeCustomSegmentSettings();
  },

  handlePrint() {
    DOMRenderer.syncPrintLayout();
    document.body.classList.add("printing");
    window.print();
  },

  render() {
    const { inputs, errors } = InputFactory.create();
    document.body.classList.toggle("dose-only-calendar", Boolean(inputs.doseOnly));

    if (errors.length > 0) {
      DOMRenderer.renderValidationErrors(errors);
      DOMRenderer.clearResults();
      DOMRenderer.syncMobileFlow();
      return false;
    }

    UIState.validationRequested = false;
    UIState.mobileValidationRequested = false;
    DOMRenderer.renderValidationErrors([]);
    const scheduleRows = ScheduleLogic.generateScheduleRows(inputs);
    const summary = ScheduleLogic.generateSummary(inputs, scheduleRows);
    const calendars = CalendarLogic.generateCalendarRange(inputs, scheduleRows);
    const viewModel = ViewModelFactory.create(inputs, scheduleRows, summary, calendars);

      DOMRenderer.render(viewModel);
      DOMRenderer.syncLayoutControls();
      DOMRenderer.syncStickyActionBarVisibility();
      DOMRenderer.syncMobileFlow();
      return true;
    },
  };

AppController.initialize();


// Simple taper is the default; a link switches to (or back from) the multi-phase taper.
document.addEventListener("click", (event) => {
  const link = event.target.closest("[data-switch-taper]");
  if (!link) return;
  const mode = link.dataset.switchTaper === "advanced" ? "advanced" : "standard";
  document.getElementById(`taper-mode-${mode}`)?.click();
  const target = mode === "advanced"
    ? document.getElementById("custom-override-panel")
    : document.querySelector(".group-primary-taper");
  target?.scrollIntoView({ behavior: "smooth", block: "start" });
});

document.addEventListener("click", (event) => {
  const button = event.target.closest("[data-inexact-action]");
  if (button) InexactDoses.handleAction(button.dataset.inexactAction);
});

// ---------------------------------------------------------------------------
// Dose list: the multi-phase taper entered the way prescriptions are written
// (one daily dose + number of days per line). Lines are converted into the
// existing custom segments, so the schedule engine is unchanged.
// ---------------------------------------------------------------------------
const DoseList = {
  rows: [],
  writing: false,
  maxLines: 120,
  // Lines added by Quick fill stay grouped with their pattern so the pattern can be edited later.
  groups: new Map(),
  nextGroup: 1,
  editingGroup: null,

  init() {
    this.rowsEl = document.getElementById("dose-list-rows");
    if (!this.rowsEl) return;
    this.rowsEl.addEventListener("input", (event) => this.handleRowInput(event));
    this.rowsEl.addEventListener("click", (event) => {
      const remove = event.target.closest("[data-dl-remove]");
      if (remove) this.removeLine(Number(remove.dataset.dlRemove));
      const edit = event.target.closest("[data-group-edit]");
      if (edit) this.editGroup(Number(edit.dataset.groupEdit));
      const drop = event.target.closest("[data-group-remove]");
      if (drop) this.removeGroup(Number(drop.dataset.groupRemove));
      const longOk = event.target.closest("[data-dl-long-ok]");
      if (longOk) this.confirmLong(Number(longOk.dataset.dlLongOk));
      const altAdd = event.target.closest("[data-dl-alt-add]");
      if (altAdd) this.toggleAlternate(Number(altAdd.dataset.dlAltAdd), true);
      const altRemove = event.target.closest("[data-dl-alt-remove]");
      if (altRemove) this.toggleAlternate(Number(altRemove.dataset.dlAltRemove), false);
    });
    // Selecting a step (click or focus) highlights its days in the Calendar Review.
    const select = (event) => {
      const line = event.target.closest?.("[data-line]");
      if (line) this.selectStep(Number(line.dataset.line));
    };
    this.rowsEl.addEventListener("focusin", select);
    this.rowsEl.addEventListener("click", select);
    this.rowsEl.addEventListener("keydown", (event) => {
      if (event.key !== "Enter") return;
      event.preventDefault();
      const line = event.target.closest("[data-line]");
      if (line && Number(line.dataset.line) === this.rows.length - 1) this.addLine(true);
    });
    document.getElementById("dose-list-add").addEventListener("click", () => this.addLine(true));
    document.getElementById("qf-apply").addEventListener("click", () => this.quickFill());
    document.getElementById("qf-cancel").addEventListener("click", () => this.cancelGroupEdit());

    // Keep the list in step when segments change elsewhere (examples, saved codes, tutorial, reset).
    const resync = () => { if (!this.writing) this.refresh(); };
    DOMRefs.customSegmentBody.addEventListener("input", resync);
    DOMRefs.customSegmentBody.addEventListener("change", resync);
    this.observer = new MutationObserver(resync);
    this.observer.observe(DOMRefs.customSegmentBody, { childList: true });
    DOMRefs.form.startingDose.addEventListener("input", resync);
    DOMRefs.form.taperStartDate.addEventListener("input", () => this.renderDates());
    DOMRefs.form.taperStartDate.addEventListener("change", () => this.renderDates());
    DOMRefs.form.dosageForm.addEventListener("change", () => this.render());
    this.refresh();
  },

  unit() {
    const form = MedicationTerms.normalizeDosageForm(DOMRefs.form.dosageForm.value);
    if (form !== "solution") return "mg";
    return MedicationTerms.normalizeSolutionUnit(DOMRefs.solutionUnitInput?.value) === "drop" ? "drops" : "mL";
  },

  round(value) {
    return Math.round(value * 1000) / 1000;
  },

  // Hidden segments -> list lines.
  fromSegments() {
    const startText = DOMRefs.form.startingDose.value.trim();
    const start = NumberUtils.parseOptionalNumber(startText);
    const segments = InputFactory.readCustomSegments([]);
    const alternates = Alternates.parse(Alternates.field()?.value || "");
    const withAlt = (line, index) => (alternates.has(index) ? { ...line, alt: String(alternates.get(index)) } : line);
    const baseline = segments[0];
    const lines = [withAlt({ dose: startText, days: baseline ? String(baseline.daysPerStep || "") : "" }, 0)];
    if (start == null) return lines;
    let dose = start;
    for (const segment of segments.slice(1)) {
      if (!segment || !segment.repeats) continue;
      for (let repeat = 0; repeat < segment.repeats; repeat += 1) {
        dose = this.round(dose + segment.doseChange);
        if (dose <= 0) return lines;
        lines.push(withAlt({ dose: String(dose), days: String(segment.daysPerStep || "") }, lines.length));
        if (lines.length >= this.maxLines) return lines;
      }
    }
    return lines;
  },

  // List lines -> hidden segments (runs of the same change and duration share one segment).
  toSegmentValues() {
    const complete = [];
    for (const line of this.rows) {
      const dose = NumberUtils.parseOptionalNumber(line.dose);
      const days = NumberUtils.parseOptionalInteger(line.days);
      if (complete.length === 0) {
        complete.push({ dose, days });
        continue;
      }
      if (dose == null || days == null) break;
      complete.push({ dose, days });
    }
    const values = [["", complete[0]?.days ?? "", ""]];
    for (let index = 1; index < complete.length; index += 1) {
      const change = this.round(complete[index].dose - complete[index - 1].dose);
      const days = complete[index].days;
      const last = values[values.length - 1];
      if (values.length > 1 && last[0] === change && last[1] === days) {
        last[2] += 1;
      } else {
        values.push([change, days, 1]);
      }
    }
    return values.map(([change, days, repeats], index) =>
      index === 0 ? ["", days === "" || days == null ? "" : String(days), ""] : [String(change), String(days), String(repeats)]
    );
  },

  // Lines with a second dose, as "line:dose" pairs for the hidden field.
  alternatesText() {
    const map = new Map();
    this.rows.forEach((line, index) => {
      const alt = NumberUtils.parseOptionalNumber(line.alt);
      if (line.alt != null && alt != null && alt > 0) map.set(index, alt);
    });
    return Alternates.serialize(map);
  },

  write() {
    this.writing = true;
    try {
      const altField = Alternates.field();
      if (altField) altField.value = this.alternatesText();
      const first = this.rows[0]?.dose ?? "";
      if (DOMRefs.form.startingDose.value !== first) {
        DOMRefs.form.startingDose.value = first;
        DOMRefs.form.startingDose.dispatchEvent(new Event("input", { bubbles: true }));
      }
      UISetup.rebuildCustomSegmentRows(this.toSegmentValues());
      UISetup.syncAdvancedCalendarPreview();
      UISetup.syncInputUnitAffixes();
      this.observer?.takeRecords(); // our own rebuild, not an outside change
    } finally {
      this.writing = false;
    }
    this.renderDates();
  },

  refresh() {
    const next = this.fromSegments();
    const same = (a, b) => NumberUtils.parseOptionalNumber(a) === NumberUtils.parseOptionalNumber(b);
    const complete = this.rows.filter((line, index) => index === 0 || (line.dose !== "" && line.days !== ""));
    const sameAlt = (a, b) => (a.alt == null || a.alt === "" ? null : NumberUtils.parseOptionalNumber(a.alt)) === (b.alt == null || b.alt === "" ? null : NumberUtils.parseOptionalNumber(b.alt));
    const unchanged = complete.length === next.length && next.every((line, index) => same(line.dose, complete[index].dose) && same(line.days, complete[index].days) && sameAlt(line, complete[index]));
    if (unchanged) return; // nothing really changed: keep blank lines and pattern groups as they are
    this.rows = next;
    this.groups.clear();
    this.cancelGroupEdit();
    this.render();
  },

  // A hand edit inside a pattern group means the pattern no longer describes it: keep the lines, drop the link.
  detachGroup(id) {
    if (id == null) return;
    this.rows.forEach((line) => { if (line.group === id) delete line.group; });
    this.groups.delete(id);
    if (this.editingGroup === id) this.cancelGroupEdit();
  },

  groupSpan(id) {
    const start = this.rows.findIndex((line) => line.group === id);
    let end = start;
    while (end + 1 < this.rows.length && this.rows[end + 1].group === id) end += 1;
    return [start, end];
  },

  editGroup(id) {
    const pattern = this.groups.get(id);
    if (!pattern) return;
    this.editingGroup = id;
    document.getElementById("qf-direction").value = pattern.direction;
    document.getElementById("qf-amount").value = pattern.amount;
    document.getElementById("qf-days").value = pattern.days;
    document.getElementById("qf-until").value = pattern.until ?? "";
    document.getElementById("qf-status").textContent = "";
    this.syncQuickFillMode();
    const details = document.getElementById("dose-list-quickfill");
    details.open = true;
    details.scrollIntoView({ behavior: "smooth", block: "nearest" });
    document.getElementById("qf-amount").focus({ preventScroll: true });
    this.render();
  },

  cancelGroupEdit() {
    this.editingGroup = null;
    this.syncQuickFillMode();
    if (this.rowsEl) this.render();
  },

  syncQuickFillMode() {
    const editing = this.editingGroup != null;
    const apply = document.getElementById("qf-apply");
    const cancel = document.getElementById("qf-cancel");
    const summary = document.querySelector("#dose-list-quickfill > summary");
    if (apply) apply.textContent = editing ? "Update these steps" : "Add these steps";
    if (cancel) cancel.hidden = !editing;
    if (summary) summary.textContent = editing ? "Edit pattern" : "Quick fill from a pattern";
    const help = document.getElementById("qf-help");
    if (help) help.textContent = editing
      ? "Change the pattern and its steps are rewritten. Patterns after it continue from its last dose."
      : "Adds steps after the last one. Example: reduce by 10 mg every 7 days until 20 mg.";
  },

  removeGroup(id) {
    const [start, end] = this.groupSpan(id);
    if (start < 0) return;
    this.rows.splice(start, end - start + 1);
    this.groups.delete(id);
    if (this.editingGroup === id) this.cancelGroupEdit();
    if (!this.rows.length) this.rows = [{ dose: "", days: "" }];
    const followed = this.regenerateGroupsAfter(start);
    this.render();
    this.write();
    const base = this.rows[start - 1]?.dose;
    document.getElementById("qf-status").textContent = `Removed ${end - start + 1} step${end === start ? "" : "s"}.` +
      (followed.length && base ? ` The next pattern now continues from ${base} ${this.unit()}.` : "");
  },

  // Doses a pattern produces after a starting dose.
  generate(base, pattern, room) {
    const lines = [];
    let dose = base;
    while (lines.length < room) {
      dose = this.round(pattern.direction === "reduce" ? dose - pattern.amount : dose + pattern.amount);
      if (pattern.direction === "reduce" && (dose <= 0 || (pattern.until != null && dose < pattern.until - 1e-9))) break;
      if (pattern.direction === "increase" && dose > pattern.until + 1e-9) break;
      lines.push({ dose: String(dose), days: String(pattern.days) });
    }
    return lines;
  },

  // Patterns are relative ("then reduce by 2.5 mg"), so groups after a change follow on from the new dose.
  // Returns the groups that were recalculated.
  regenerateGroupsAfter(index) {
    const updated = [];
    let i = index;
    while (i < this.rows.length) {
      const id = this.rows[i].group;
      if (id == null || !this.groups.has(id) || this.rows[i - 1]?.group === id) { i += 1; continue; }
      const [start, end] = this.groupSpan(id);
      const base = NumberUtils.parseOptionalNumber(this.rows[start - 1]?.dose);
      if (base == null) { i = end + 1; continue; }
      const room = this.maxLines - (this.rows.length - (end - start + 1));
      const fresh = this.generate(base, this.groups.get(id), room);
      fresh.forEach((line) => { line.group = id; });
      const old = this.rows.slice(start, end + 1).map((line) => `${line.dose}x${line.days}`).join();
      if (old !== fresh.map((line) => `${line.dose}x${line.days}`).join()) updated.push(id);
      if (!fresh.length) this.groups.delete(id);
      this.rows.splice(start, end - start + 1, ...fresh);
      i = start + fresh.length;
    }
    return updated;
  },

  describePattern(pattern) {
    const unit = this.unit();
    const verb = pattern.direction === "reduce" ? "Reduce" : "Increase";
    const until = pattern.until == null ? (pattern.direction === "reduce" ? " until stopped" : "") : ` until ${pattern.until} ${unit}`;
    return `${verb} by ${pattern.amount} ${unit} every ${pattern.days} day${pattern.days === 1 ? "" : "s"}${until}`;
  },

  handleRowInput(event) {
    const line = event.target.closest("[data-line]");
    if (!line) return;
    const index = Number(line.dataset.line);
    const field = event.target.dataset.dlField;
    if (!field || !this.rows[index]) return;
    this.rows[index][field] = event.target.value.trim();

    if (this.rows[index].group != null) {
      this.detachGroup(this.rows[index].group);
      this.renderGroupHeads();
    }
    this.write();
  },

  toggleAlternate(index, on) {
    const line = this.rows[index];
    if (!line) return;
    this.detachGroup(line.group);
    if (on) line.alt = line.alt ?? ""; else delete line.alt;
    this.render();
    this.write();
    if (on) this.rowsEl.querySelector(`[data-line="${index}"] [data-dl-field="alt"]`)?.focus();
  },

  addLine(focus) {
    if (this.rows.length >= this.maxLines) return;
    const previous = this.rows[this.rows.length - 1];
    this.rows.push({ dose: "", days: previous?.days || "" });
    this.render();
    this.write();
    if (focus) this.rowsEl.querySelector(`[data-line="${this.rows.length - 1}"] [data-dl-field="dose"]`)?.focus();
  },

  removeLine(index) {
    this.detachGroup(this.rows[index]?.group);
    if (this.rows.length <= 1) {
      this.rows = [{ dose: "", days: "" }];
    } else {
      this.rows.splice(index, 1);
    }
    this.render();
    this.write();
  },

  quickFill() {
    const status = document.getElementById("qf-status");
    const direction = document.getElementById("qf-direction").value;
    const amount = NumberUtils.parseOptionalNumber(document.getElementById("qf-amount").value);
    const days = NumberUtils.parseOptionalInteger(document.getElementById("qf-days").value);
    const untilText = document.getElementById("qf-until").value.trim();
    const until = untilText === "" ? null : NumberUtils.parseOptionalNumber(untilText);
    const unit = this.unit();

    const editing = this.editingGroup != null && this.groups.has(this.editingGroup);
    const [groupStart, groupEnd] = editing ? this.groupSpan(this.editingGroup) : [-1, -1];
    let last = editing ? groupStart - 1 : this.rows.length - 1;
    while (last > 0 && NumberUtils.parseOptionalNumber(this.rows[last].dose) == null) last -= 1;
    const base = NumberUtils.parseOptionalNumber(this.rows[last]?.dose);

    if (base == null) { status.textContent = "Enter the starting dose on the first line first."; return; }
    if (amount == null || amount <= 0) { status.textContent = `Enter how many ${unit} to change by.`; return; }
    if (days == null || days < 1) { status.textContent = "Enter how many days each dose lasts."; return; }
    if (direction === "increase" && until == null) { status.textContent = `Enter the dose to increase up to.`; return; }

    const before = editing ? this.rows.slice(0, groupStart) : this.rows.slice(0, last + 1);
    const after = editing ? this.rows.slice(groupEnd + 1) : [];
    if (!editing && !before[last].days) before[last].days = String(days);

    const added = this.generate(base, { direction, amount, days, until }, this.maxLines - before.length - after.length);

    if (added.length === 0) {
      status.textContent = editing
        ? "That pattern doesn't produce any steps. Change it, or use Remove on the group."
        : "That pattern doesn't add any steps after the last one.";
      return;
    }
    const id = editing ? this.editingGroup : this.nextGroup++;
    this.groups.set(id, { direction, amount, days, until });
    added.forEach((line) => { line.group = id; });
    this.rows = [...before, ...added, ...after];
    const followed = editing ? this.regenerateGroupsAfter(before.length + added.length) : [];
    this.editingGroup = null;
    this.syncQuickFillMode();
    this.render();
    this.write();
    const range = `${added[0].dose} to ${added[added.length - 1].dose} ${unit}`;
    const followNote = followed.length ? ` The pattern${followed.length === 1 ? "" : "s"} after it now continue${followed.length === 1 ? "s" : ""} from ${added[added.length - 1].dose} ${unit}.` : "";
    status.textContent = editing
      ? `Updated the pattern: now ${added.length} step${added.length === 1 ? "" : "s"}, ${range}.${followNote}`
      : `Added ${added.length} step${added.length === 1 ? "" : "s"}: ${range}. Use Edit pattern above them to change it later.`;
  },

  dateRange(offset, days) {
    const startValue = DOMRefs.form.taperStartDate.value;
    if (!startValue || !days) return "";
    const start = new Date(`${startValue}T00:00:00`);
    if (Number.isNaN(start.getTime())) return "";
    const from = new Date(start); from.setDate(from.getDate() + offset);
    const to = new Date(start); to.setDate(to.getDate() + offset + days - 1);
    const fmt = (date, withMonth) => date.toLocaleDateString("en-CA", withMonth ? { month: "short", day: "numeric" } : { day: "numeric" });
    if (days === 1) return fmt(from, true);
    return `${fmt(from, true)} – ${fmt(to, to.getMonth() !== from.getMonth())}`;
  },

  maxDays: 365,
  // Steps longer than this ask for confirmation before the Calendar Review is drawn.
  longDays: 90,

  // A long step (over longDays, within maxDays) that hasn't been confirmed at its current length.
  needsLongConfirm(line) {
    const days = NumberUtils.parseOptionalInteger(String(line?.days ?? "").trim());
    return days != null && days > this.longDays && days <= this.maxDays && line.longOk !== String(days);
  },

  confirmLong(index) {
    const line = this.rows[index];
    const days = NumberUtils.parseOptionalInteger(String(line?.days ?? "").trim());
    if (!line || days == null) return;
    line.longOk = String(days);
    this.renderDates();
    UISetup.syncAdvancedCalendarPreview();
    this.rowsEl.querySelector(`[data-line="${index}"] [data-dl-field="days"]`)?.focus();
  },
  // The Calendar Review draws every month of the taper, so very long tapers aren't previewed.
  maxPreviewDays: 731,

  dayProblem(line) {
    const text = String(line?.days ?? "").trim();
    if (text === "") return "";
    const days = NumberUtils.parseOptionalInteger(text);
    if (days == null || days < 1) return "Enter at least 1 day.";
    if (days > this.maxDays) return `A step can be at most ${this.maxDays} days. Check the number of days.`;
    return "";
  },

  invalidSteps() {
    return this.rows.map((line, index) => (this.dayProblem(line) ? index + 1 : null)).filter((step) => step != null);
  },

  // Why the Calendar Review can't be shown right now, or "".
  previewProblem() {
    const bad = this.invalidSteps();
    if (bad.length) {
      const list = bad.length === 1 ? `Step ${bad[0]} has` : `Steps ${bad.join(", ")} have`;
      return `${list} more days than a step can have (${this.maxDays}). The calendar will show again once that's fixed.`;
    }
    const unconfirmed = this.rows.map((line, index) => (this.needsLongConfirm(line) ? index + 1 : null)).filter((step) => step != null);
    if (unconfirmed.length) {
      const list = unconfirmed.length === 1 ? `Step ${unconfirmed[0]} is` : `Steps ${unconfirmed.join(", ")} are`;
      return `${list} longer than ${this.longDays} days. Confirm ${unconfirmed.length === 1 ? "it's" : "they're"} intentional above the days box to show the calendar.`;
    }
    const total = this.spans().reduce((sum, span) => sum + span.days, 0);
    if (total > this.maxPreviewDays) {
      return `This taper adds up to ${total} days, more than 2 years, so the calendar preview isn't shown. Check the number of days on each step.`;
    }
    return "";
  },

  // Day offset and length of each line.
  spans() {
    let offset = 0;
    return this.rows.map((line) => {
      const days = NumberUtils.parseOptionalInteger(line.days) || 0;
      const span = { offset, days };
      offset += days;
      return span;
    });
  },

  isAlternating(line) {
    const alt = NumberUtils.parseOptionalNumber(line?.alt);
    return line?.alt != null && alt != null && alt > 0;
  },

  // "then reduce by 50 mg", "then 150 mg daily", "then 150 mg alternating with 100 mg".
  changeText(previous, line, unit) {
    const before = NumberUtils.parseOptionalNumber(previous?.dose);
    const dose = NumberUtils.parseOptionalNumber(line?.dose);
    if (before == null || dose == null) return "";
    if (this.isAlternating(line)) return `then ${dose} ${unit} alternating with ${NumberUtils.parseOptionalNumber(line.alt)} ${unit}`;
    const diff = this.round(dose - before);
    if (this.isAlternating(previous) || diff === 0) return `then ${dose} ${unit} daily`;
    return `then ${diff < 0 ? "reduce" : "increase"} by ${Math.abs(diff)} ${unit}`;
  },

  // First seven days of an alternating step with their weekdays (shown on small screens, where the calendar is hidden).
  weekMarkup(line, span, unit) {
    const startValue = DOMRefs.form.taperStartDate.value;
    const dose = NumberUtils.parseOptionalNumber(line.dose);
    // Only alternating steps need it: a daily step's week is one number repeated.
    if (!startValue || dose == null || !span.days || !this.isAlternating(line)) return "";
    const start = new Date(`${startValue}T00:00:00`);
    if (Number.isNaN(start.getTime())) return "";
    const alt = NumberUtils.parseOptionalNumber(line.alt);
    const cells = [];
    for (let day = 0; day < Math.min(7, span.days); day += 1) {
      const date = new Date(start); date.setDate(date.getDate() + span.offset + day);
      const value = alt != null && day % 2 === 1 ? alt : dose;
      cells.push(`<span class="${alt != null && day % 2 === 1 ? "is-alt" : ""}"><small>${date.toLocaleDateString("en-CA", { weekday: "short" })}</small>${Html.escape(String(value))}</span>`);
    }
    return cells.join("");
  },

  renderDates() {
    if (!this.rowsEl) return;
    const unit = this.unit();
    const spans = this.spans();
    this.rows.forEach((line, index) => {
      const item = this.rowsEl.querySelector(`[data-line="${index}"]`);
      if (!item) return;
      const target = item.querySelector(".dl-dates");
      const { offset, days } = spans[index];
      if (target) target.textContent = days ? `${this.dateRange(offset, days)} · ${days} day${days === 1 ? "" : "s"}` : "";
      const problem = this.dayProblem(line);
      const long = !problem && this.needsLongConfirm(line);
      item.classList.toggle("is-invalid", Boolean(problem));
      item.classList.toggle("is-long", long);
      const flag = item.querySelector(".dl-days-flag");
      if (flag) {
        flag.hidden = !long;
        if (long) flag.querySelector(".dl-days-flag-text").textContent = `Over ${this.longDays} days. Intentional?`;
      }
      const error = item.querySelector(".dl-step-error");
      if (error) { error.textContent = problem; error.hidden = !problem; }
      const week = item.querySelector(".dl-week");
      if (week) week.innerHTML = this.weekMarkup(line, spans[index], unit);
      const change = this.rowsEl.querySelector(`[data-change="${index}"]`);
      if (change) {
        const text = this.changeText(this.rows[index - 1], line, unit);
        change.querySelector(".dl-change-text").textContent = text;
        change.hidden = !text;
      }
    });
    this.applyHighlight();
  },

  selectStep(index) {
    if (this.selected === index) return;
    this.selected = index;
    this.rowsEl.querySelectorAll(".dl-step").forEach((item) => item.classList.toggle("is-selected", Number(item.dataset.line) === index));
    this.applyHighlight();
  },

  // Highlight the selected step's days in the Calendar Review.
  applyHighlight() {
    const preview = DOMRefs.advancedCalendarPreview;
    if (!preview) return;
    preview.querySelectorAll(".is-step-highlight").forEach((cell) => cell.classList.remove("is-step-highlight"));
    const index = this.selected;
    const startValue = DOMRefs.form.taperStartDate.value;
    if (index == null || !this.rows[index] || !startValue) return;
    const { offset, days } = this.spans()[index];
    if (!days) return;
    const start = new Date(`${startValue}T00:00:00`);
    if (Number.isNaN(start.getTime())) return;
    const iso = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
    for (let day = 0; day < days; day += 1) {
      const date = new Date(start); date.setDate(date.getDate() + offset + day);
      preview.querySelector(`[data-date="${iso(date)}"]`)?.classList.add("is-step-highlight");
    }
  },

  groupHeadMarkup(line, index) {
    if (line.group == null || this.rows[index - 1]?.group === line.group) return "";
    const pattern = this.groups.get(line.group);
    if (!pattern) return "";
    const count = this.rows.filter((row) => row.group === line.group).length;
    const editing = this.editingGroup === line.group;
    return `
        <li class="dose-list-group${editing ? " is-editing" : ""}" data-group="${line.group}">
          <span class="dl-group-text"><strong>${Html.escape(this.describePattern(pattern))}</strong> · ${count} step${count === 1 ? "" : "s"}${editing ? " · editing below" : ""}</span>
          <span class="dl-group-actions">
            <button type="button" class="link-button" data-group-edit="${line.group}">Edit pattern</button>
            <button type="button" class="link-button dl-group-remove" data-group-remove="${line.group}">Remove</button>
          </span>
        </li>`;
  },

  // Remove headers whose group was just detached, without re-rendering the inputs being typed in.
  renderGroupHeads() {
    this.rowsEl.querySelectorAll(".dose-list-group").forEach((head) => {
      if (!this.groups.has(Number(head.dataset.group))) head.remove();
    });
    this.rowsEl.querySelectorAll(".dl-step.is-grouped").forEach((row) => {
      if (this.rows[Number(row.dataset.line)]?.group == null) row.classList.remove("is-grouped", "is-editing");
    });
  },

  render() {
    if (!this.rowsEl) return;
    const unit = this.unit();
    document.querySelectorAll(".dl-unit").forEach((el) => { el.textContent = unit; });
    if (this.selected != null && this.selected >= this.rows.length) this.selected = null;
    this.rowsEl.innerHTML = this.rows
      .map((line, index) => {
        const step = index + 1;
        const alternating = line.alt != null;
        const classes = ["dl-step"];
        if (line.group != null) classes.push("is-grouped");
        if (line.group != null && line.group === this.editingGroup) classes.push("is-editing");
        if (this.selected === index) classes.push("is-selected");
        return `${index > 0 ? `<li class="dl-change" data-change="${index}" aria-hidden="true"><span class="dl-change-text"></span></li>` : ""}${this.groupHeadMarkup(line, index)}
        <li class="${classes.join(" ")}" data-line="${index}">
          <div class="dl-step-head">
            <span class="dl-step-badge">Step ${step}</span>
            <span class="dl-dates"></span>
            <span class="dl-mode-toggle" role="group" aria-label="Dose pattern, step ${step}">
              <button type="button" class="dl-mode" data-dl-alt-remove="${index}" aria-pressed="${!alternating}">Daily</button>
              <button type="button" class="dl-mode" data-dl-alt-add="${index}" aria-pressed="${alternating}">Alternating</button>
            </span>
            <button type="button" class="dl-remove" data-dl-remove="${index}" aria-label="Remove step ${step}" ${this.rows.length === 1 ? "disabled" : ""}>×</button>
          </div>
          <div class="dl-step-body">
            <label class="dl-cell dl-cell-dose"><span class="dl-label">${index === 0 ? "Starting dose" : "Dose"}</span>
              <span class="dl-input"><input data-dl-field="dose" type="number" min="0" step="any" inputmode="decimal" value="${Html.escape(line.dose)}" aria-label="${index === 0 ? "Starting dose" : `Dose, step ${step}`} (${unit})"><span>${unit}</span></span>
            </label>
            ${alternating
              ? `<span class="dl-word">alternating with</span>
            <label class="dl-cell dl-cell-dose"><span class="dl-label">Second dose</span>
              <span class="dl-input"><input data-dl-field="alt" type="number" min="0" step="any" inputmode="decimal" value="${Html.escape(line.alt)}" aria-label="Alternating dose, step ${step} (${unit})"><span>${unit}</span></span>
            </label>`
              : `<span class="dl-word">daily</span>`}
            <span class="dl-word">for</span>
            <span class="dl-days-wrap">
            <span class="dl-days-flag" hidden>
              <span class="dl-days-flag-text"></span>
              <button type="button" class="dl-days-flag-ok" data-dl-long-ok="${index}">Yes</button>
            </span>
            <label class="dl-cell dl-cell-days"><span class="dl-label">Days</span>
              <span class="dl-input"><input data-dl-field="days" type="number" min="1" max="${this.maxDays}" step="1" inputmode="numeric" value="${Html.escape(line.days)}" aria-label="Number of days, step ${step}" aria-describedby="dl-step-error-${index}"><span>days</span></span>
            </label>
            </span>
          </div>
          <p class="dl-step-error" id="dl-step-error-${index}" role="alert" hidden></p>
          <div class="dl-week" aria-hidden="true"></div>
        </li>`;
      })
      .join("");
    this.renderDates();
  },
};

DoseList.init();

// Loading defaults, an example or a reset clears alternating doses; a saved code brings its own back.
{
  const applyDefaults = UISetup.applyFormDefaults;
  UISetup.applyFormDefaults = function (...args) {
    const field = Alternates.field();
    if (field) field.value = "";
    return applyDefaults.apply(this, args);
  };
  const syncPreview = UISetup.syncAdvancedCalendarPreview;
  UISetup.syncAdvancedCalendarPreview = function (...args) {
    const problem = DOMRefs.useCustomOverrideInput.value === "true" ? DoseList.previewProblem() : "";
    if (problem && DOMRefs.advancedCalendarPreview) {
      DOMRefs.advancedCalendarPreview.classList.remove("is-hidden");
      UISetup.renderAdvancedCalendarPreviewPlaceholder(problem);
      return undefined;
    }
    const result = syncPreview.apply(this, args);
    DoseList.applyHighlight();
    return result;
  };
  const applyImported = UISetup.applyImportedConfiguration;
  UISetup.applyImportedConfiguration = function (state, ...rest) {
    const result = applyImported.call(this, state, ...rest);
    const field = Alternates.field();
    if (field) field.value = Alternates.serialize(Alternates.parse(state?.customAlternates || ""));
    DoseList.refresh();
    UISetup.syncAdvancedCalendarPreview();
    return result;
  };
}

// Evidence slideshow beside the guided setup: advances every 10 s. Any interaction (arrows, dots,
// arrow keys, reference links) holds it on the current slide for 5 minutes, then it resumes.
// Hovering pauses it while the pointer is over it; Pause stops it until Play; it never
// auto-advances for people who prefer reduced motion.
(() => {
  const root = document.getElementById("evidence-slides");
  if (!root) return;
  const ADVANCE_MS = 10 * 1000;
  const HOLD_AFTER_INTERACTION_MS = 5 * 60 * 1000;
  const slides = [...root.querySelectorAll(".evidence-slide")];
  const dots = [...root.querySelectorAll(".evidence-dot")];
  const position = document.getElementById("evidence-position");
  const pauseButton = root.querySelector('[data-evidence="pause"]');
  const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  let index = 0, timer = null, hovering = false, userPaused = Boolean(reduceMotion);

  const show = (next) => {
    index = (next + slides.length) % slides.length;
    slides.forEach((slide, i) => { slide.hidden = i !== index; slide.classList.toggle("is-active", i === index); });
    dots.forEach((dot, i) => { if (i === index) dot.setAttribute("aria-current", "true"); else dot.removeAttribute("aria-current"); });
    if (position) position.textContent = `${index + 1} / ${slides.length}`;
  };
  const visible = () => root.offsetParent !== null && document.visibilityState === "visible";
  // Wait `delay`, then advance (if nobody is hovering and the panel is on screen) and keep going every 10 s.
  const schedule = (delay = ADVANCE_MS) => {
    clearTimeout(timer);
    if (userPaused) return;
    timer = setTimeout(() => {
      if (!hovering && visible()) show(index + 1);
      schedule(ADVANCE_MS);
    }, delay);
  };
  const interacted = () => schedule(HOLD_AFTER_INTERACTION_MS);
  const setPaused = (paused) => {
    userPaused = paused;
    pauseButton.textContent = paused ? "Play" : "Pause";
    pauseButton.setAttribute("aria-pressed", String(paused));
    schedule();
  };

  root.addEventListener("click", (event) => {
    const go = event.target.closest("[data-evidence-go]");
    const action = event.target.closest("[data-evidence]")?.dataset.evidence;
    if (action === "pause") { setPaused(!userPaused); return; }
    if (go) show(Number(go.dataset.evidenceGo));
    if (action === "prev") show(index - 1);
    if (action === "next") show(index + 1);
    if (go || action || event.target.closest("a, summary")) interacted();
  });
  root.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") { show(index - 1); interacted(); }
    if (event.key === "ArrowRight") { show(index + 1); interacted(); }
  });
  root.addEventListener("mouseenter", () => { hovering = true; });
  root.addEventListener("mouseleave", () => { hovering = false; });
  setPaused(userPaused);
  show(0);
})();

// ---------------------------------------------------------------------------
// "How does the taper end?" (layout 1, Oct 2026 pharmacist feedback).
// One plain question replaces Total Taper Steps / Final Dose / Til Discontinuation.
// It writes into those original fields, so the schedule engine is unchanged.
// Layout 2 shows the original fields for side-by-side comparison.
// ---------------------------------------------------------------------------
const TaperEnd = {
  writing: false,
  storageKey: "calendrx_taper_layout",

  init() {
    this.root = document.getElementById("taper-end");
    if (!this.root || !DOMRefs.form) return;
    this.preview = document.getElementById("taper-end-preview");
    this.doseInput = document.getElementById("taper-end-dose");
    this.changesInput = document.getElementById("taper-end-changes");
    this.radios = [...this.root.querySelectorAll('input[name="taperEnd"]')];

    this.radios.forEach((radio) => radio.addEventListener("change", () => this.apply()));
    this.doseInput.addEventListener("input", () => { this.select("dose"); this.apply(); });
    this.changesInput.addEventListener("input", () => { this.select("changes"); this.apply(); });
    this.doseInput.addEventListener("focus", () => { if (this.mode() !== "dose") { this.select("dose"); this.apply(); } });
    this.changesInput.addEventListener("focus", () => { if (this.mode() !== "changes") { this.select("changes"); this.apply(); } });

    // Anything else that changes the taper refreshes the preview (and the choice, if it came from outside).
    DOMRefs.form.addEventListener("input", (event) => {
      if (this.writing || this.root.contains(event.target)) return;
      if (["total-steps", "final-dose"].includes(event.target.id)) this.syncFromFields();
      else if (this.isLayout1() && this.mode() === "changes") this.apply(); // keep the number of changes when the step size changes
      else this.renderPreview();
    });
    DOMRefs.form.addEventListener("change", () => { if (!this.writing) this.renderPreview(); });
    DOMRefs.doseDirectionButtons.forEach((button) => button.addEventListener("click", () => this.afterDirectionChange()));
    DOMRefs.totalStepsDiscontinuationButton.addEventListener("click", () => this.syncFromFields());

    // Programmatic loads (examples, saved codes, reset, tutorial) set the original fields directly.
    for (const name of ["applyFormDefaults", "applyImportedConfiguration"]) {
      const original = UISetup[name];
      UISetup[name] = function (...args) { const result = original.apply(this, args); TaperEnd.syncFromFields(); return result; };
    }
    const setStep = MobileFlow.setStep;
    MobileFlow.setStep = function (...args) { const result = setStep.apply(this, args); TaperEnd.renderPreview(); return result; };

    document.addEventListener("click", (event) => {
      const button = event.target.closest("[data-taper-layout]");
      if (button) this.setLayout(button.dataset.taperLayout);
    });

    let saved = "1";
    try { saved = localStorage.getItem(this.storageKey) || "1"; } catch { /* storage unavailable: default layout */ }
    this.setLayout(saved, { initial: true });
  },

  isLayout1() { return document.body.classList.contains("taper-layout-1"); },
  mode() { return this.radios.find((radio) => radio.checked)?.value || "zero"; },
  select(mode) { this.radios.forEach((radio) => { radio.checked = radio.value === mode; }); },
  isReducing() { return (DOMRefs.doseChangeDirectionInput.value || "reduce") !== "increase"; },

  setLayout(layout, { initial = false } = {}) {
    const value = layout === "2" ? "2" : "1";
    document.body.classList.toggle("taper-layout-1", value === "1");
    document.body.classList.toggle("taper-layout-2", value === "2");
    document.querySelectorAll("[data-taper-layout]").forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.taperLayout === value));
    });
    try { localStorage.setItem(this.storageKey, value); } catch { /* per-browser convenience only */ }
    if (value === "1") {
      if (initial && !DOMRefs.form.totalSteps.value && !DOMRefs.finalDoseInput.value && this.isReducing()) {
        this.select("zero");
        this.apply(); // a fresh form in layout 1 starts as "taper to zero"
      } else {
        this.syncFromFields();
      }
    }
  },

  // Original fields -> the choice shown in layout 1.
  syncFromFields() {
    if (this.writing || !this.root) return;
    const isDiscontinuation = DOMRefs.totalStepsModeInput.value === "discontinuation";
    const driver = UISetup.getStandardTaperDriver();
    const finalDose = NumberUtils.parseOptionalNumber(DOMRefs.finalDoseInput.value);
    const steps = NumberUtils.parseOptionalInteger(DOMRefs.form.totalSteps.value);
    if (isDiscontinuation) {
      this.select("zero");
    } else if (driver === "finalDose" && finalDose != null) {
      if (finalDose <= 0 && this.isReducing()) this.select("zero");
      else { this.select("dose"); this.doseInput.value = DOMRefs.finalDoseInput.value; }
    } else if (steps != null) {
      this.select("changes");
      this.changesInput.value = String(Math.max(steps - 1, 0));
    }
    this.syncDirectionAvailability();
    this.renderPreview();
  },

  // Choice in layout 1 -> original fields.
  apply() {
    if (!this.root || !this.isLayout1()) { this.renderPreview(); return; }
    this.writing = true;
    try {
      const mode = this.mode();
      const wantDiscontinuation = mode === "zero";
      if ((DOMRefs.totalStepsModeInput.value === "discontinuation") !== wantDiscontinuation) {
        DOMRefs.totalStepsModeInput.value = wantDiscontinuation ? "discontinuation" : "manual";
        UISetup.syncTotalStepsMode();
      }
      if (mode === "dose") {
        DOMRefs.finalDoseInput.value = this.doseInput.value.trim();
        AppController.handleFinalDoseInput();
      } else if (mode === "changes") {
        const changes = NumberUtils.parseOptionalInteger(this.changesInput.value);
        DOMRefs.form.totalSteps.value = changes == null || changes < 0 ? "" : String(changes + 1);
        AppController.handleTotalStepsInput();
      }
      UISetup.syncInputUnitAffixes();
    } finally {
      this.writing = false;
    }
    this.renderPreview();
  },

  syncDirectionAvailability() {
    const zero = this.radios.find((radio) => radio.value === "zero");
    const reducing = this.isReducing();
    zero.disabled = !reducing;
    zero.closest(".taper-end-option").classList.toggle("is-disabled", !reducing);
    document.getElementById("taper-end-dose-label").textContent = reducing ? "Stop at a set dose" : "Increase up to a set dose";
    if (!reducing && this.mode() === "zero") this.select("dose");
  },

  afterDirectionChange() {
    const wasZero = this.mode() === "zero";
    this.syncDirectionAvailability();
    if (wasZero && !this.isReducing()) this.doseInput.focus({ preventScroll: true });
    this.apply();
  },

  unit() { return typeof DoseList !== "undefined" ? DoseList.unit() : "mg"; },

  dateText(date) {
    return date.toLocaleDateString("en-CA", { month: "short", day: "numeric" });
  },

  renderPreview() {
    if (!this.preview) return;
    if (DOMRefs.useCustomOverrideInput.value === "true") { this.preview.textContent = ""; return; }
    this.syncDirectionAvailability();
    const mode = this.mode();
    const unit = this.unit();
    const say = (html) => { this.preview.innerHTML = html; };
    const startText = DOMRefs.form.startingDose.value.trim();
    if (!startText || !DOMRefs.form.doseChangePerStep.value.trim() || !DOMRefs.form.daysPerStep.value.trim()) {
      say('<span class="taper-end-hint">Enter the starting dose, dose change and days per step to see the taper here.</span>');
      return;
    }
    if (mode === "dose" && !this.doseInput.value.trim()) { say(`<span class="taper-end-hint">Enter the dose to ${this.isReducing() ? "stop at" : "increase up to"}.</span>`); return; }
    if (mode === "changes" && !this.changesInput.value.trim()) { say('<span class="taper-end-hint">Enter how many times the dose changes.</span>'); return; }

    let inputs, errors;
    try { ({ inputs, errors } = InputFactory.create({ skipStrengths: true })); } catch { return; }
    if (errors.length) {
      say(`<span class="taper-end-hint is-error">${Html.escape(this.friendlyError(errors[0]))}</span>`);
      return;
    }
    const rows = ScheduleLogic.generateScheduleRows(inputs).filter((row) => !NumberUtils.isNearZero(row.doseMg));
    if (!rows.length) { say('<span class="taper-end-hint">No doses to show yet.</span>'); return; }

    const levels = [];
    rows.forEach((row) => { if (!levels.length || levels[levels.length - 1] !== row.doseMg) levels.push(row.doseMg); });
    const fmt = (dose) => Formatters.dose(dose).replace(/\s*mg$/, "");
    let sequence = levels.map(fmt);
    if (sequence.length > 8) sequence = [...sequence.slice(0, 3), "…", ...sequence.slice(-2)];
    const last = rows[rows.length - 1];
    const nextWouldBeZero = this.isReducing() && last.doseMg + inputs.doseChangePerStep <= 0;
    const stops = mode === "zero" || (mode !== "dose" && nextWouldBeZero) || (mode === "dose" && Number(this.doseInput.value) <= 0);
    const ending = stops ? ", then stop" : (mode === "dose" ? " (calendar ends at this dose)" : " (calendar ends here)");
    const stopDate = new Date(last.date); stopDate.setDate(stopDate.getDate() + 1);
    const changes = levels.length - 1;
    say(`<strong>${Html.escape(sequence.join(" → "))} ${unit}${ending}</strong>
      <span>${rows.length} day${rows.length === 1 ? "" : "s"} · ${changes} dose change${changes === 1 ? "" : "s"} · last dose ${this.dateText(last.date)}${stops ? ` · stop ${this.dateText(stopDate)}` : ""}</span>`);
  },

  friendlyError(message) {
    const map = [
      [/Til discontinuation requires a reducing dose change/, "Taper to zero needs a dose reduction greater than 0."],
      [/Unable to calculate total taper steps til discontinuation/, "Check the starting dose and dose change."],
      [/Final dose must be 0 or greater/, "Enter the dose to stop at (0 or more)."],
      [/For a reducing taper, final dose cannot be greater/, "When reducing, the dose to stop at can't be higher than the starting dose."],
      [/For an increasing taper, final dose cannot be less/, "When increasing, the target dose can't be lower than the starting dose."],
      [/Unable to calculate total taper steps for the requested final dose/, "That dose can't be reached with this dose change."],
      [/Total taper steps must be 0 or greater/, "Enter how many times the dose changes."],
    ];
    const hit = map.find(([pattern]) => pattern.test(message));
    return hit ? hit[1] : message;
  },
};

TaperEnd.init();

// In layout 1, show validation messages in the same plain wording as the new question.
(() => {
  const original = DOMRenderer.renderValidationErrors;
  DOMRenderer.renderValidationErrors = function (errors, ...rest) {
    let shown = document.body.classList.contains("taper-layout-1") ? errors.map((error) => TaperEnd.friendlyError(error)) : errors;
    // Custom "rows" are internal: name the step(s) in the dose list instead.
    if (shown.some((error) => /^Custom row \d+ days per step must be between 1 and 365\.$/.test(error))) {
      const steps = DoseList.invalidSteps();
      const named = steps.length
        ? `${steps.length === 1 ? `Step ${steps[0]}` : `Steps ${steps.join(", ")}`}: a step can be 1 to ${DoseList.maxDays} days.`
        : `Each step can be 1 to ${DoseList.maxDays} days.`;
      shown = [...new Set(shown.map((error) => (/^Custom row \d+ days per step must be between 1 and 365\.$/.test(error) ? named : error)))];
    }
    return original.call(this, shown, ...rest);
  };
})();

// ---------------------------------------------------------------------------
// Show the math: the tablet/capsule counts worked out step by step from the
// taper as entered, then counted again day by day from the calendar rows. The
// two counts come from different calculations, so if they ever disagree the
// panel says so instead of showing a tick.
// ---------------------------------------------------------------------------
const MathProof = {
  fraction(value) {
    const rounded = Math.round(value * 1000) / 1000;
    const whole = Math.floor(rounded);
    const part = Math.round((rounded - whole) * 100) / 100;
    const symbol = { 0.25: "¼", 0.5: "½", 0.75: "¾" }[part];
    if (part === 0) return whole.toLocaleString("en-CA");
    if (symbol) return `${whole ? whole.toLocaleString("en-CA") : ""}${symbol}`;
    return rounded.toLocaleString("en-CA", { maximumFractionDigits: 2 });
  },

  amount(value) {
    return (Math.round(value * 1000) / 1000).toLocaleString("en-CA", { maximumFractionDigits: 3 });
  },

  // Every date a dose covers, grouped by month: "Dec 14, 16, 18 · Jan 1, 3".
  dateList(dates) {
    const groups = [];
    dates.forEach((date) => {
      const month = date.toLocaleDateString("en-CA", { month: "short" });
      const last = groups[groups.length - 1];
      if (last && last.month === month && last.year === date.getFullYear()) last.days.push(date.getDate());
      else groups.push({ month, year: date.getFullYear(), days: [date.getDate()] });
    });
    return groups.map((g) => `${g.month} ${g.days.join(", ")}`).join(" · ");
  },

  tipFor(part, dose) {
    if (!part.allDates?.length) return "";
    return `${dose} on ${part.days} day${part.days === 1 ? "" : "s"}: ${MathProof.dateList(part.allDates)}`;
  },

  shortDate(date) {
    return date.toLocaleDateString("en-CA", { month: "short", day: "numeric" });
  },

  range(start, days) {
    const end = DateUtils.addDays(start, days - 1);
    return days === 1 ? MathProof.shortDate(start) : `${MathProof.shortDate(start)} – ${MathProof.shortDate(end)}`;
  },

  // The steps as entered: custom segments (with alternating doses) or the simple taper's steps.
  steps(inputs) {
    const totalDays = Templates.totalTaperDays(inputs);
    const steps = [];
    if (inputs.useCustomOverride) {
      let day = 0;
      let dose = inputs.startingDose;
      inputs.customSegments.forEach((segment, index) => {
        if (index > 0 && (!segment || !(segment.repeats > 0))) return;
        const repeats = index === 0 ? 1 : segment.repeats;
        for (let repeat = 0; repeat < repeats; repeat += 1) {
          if (index > 0) dose = Math.round((dose + segment.doseChange) * 1000) / 1000;
          const days = segment?.daysPerStep > 0 ? segment.daysPerStep : 0;
          if (days > 0) {
            const alt = (inputs.customAlternates || []).find((span) => span.start === day && span.days === days);
            steps.push({ start: day, days, dose, alt: alt ? alt.dose : null });
          }
          day += days;
        }
      });
    } else if (inputs.daysPerStep > 0) {
      for (let day = 0; day < totalDays; day += inputs.daysPerStep) {
        steps.push({ start: day, days: Math.min(inputs.daysPerStep, totalDays - day), dose: Templates.standardDose(day, inputs), alt: null });
      }
    }
    // The schedule stops at the first zero dose; so does the proof.
    const kept = [];
    for (const step of steps) {
      if (step.start >= totalDays || NumberUtils.isNearZero(step.dose) || step.dose < 0) break;
      kept.push({ ...step, days: Math.min(step.days, totalDays - step.start) });
    }
    return kept;
  },

  build(inputs, rows) {
    const form = inputs.dosageForm;
    const solution = form === "solution";
    const counted = !solution && !inputs.doseOnly && inputs.strengths.length > 0;
    const noun = MedicationTerms.plural(form, inputs.solutionUnit);
    const unit = solution ? MedicationTerms.solutionUnitLabel(inputs.solutionUnit, 2) : "mg";
    const strengths = counted ? inputs.strengths : [];
    const stepTotals = Object.fromEntries(strengths.map((s) => [s.key, 0]));
    let stepAmount = 0;
    let stepDays = 0;
    let inexactDays = 0;

    const steps = MathProof.steps(inputs).map((step, index) => {
      const startDate = DateUtils.addDays(inputs.taperStartDate, step.start);
      const firstDays = step.alt != null ? Math.ceil(step.days / 2) : step.days;
      const doses = [{ dose: step.dose, days: firstDays, offset: 0 }];
      if (step.alt != null && step.days > 1) doses.push({ dose: step.alt, days: step.days - firstDays, offset: 1 });
      const totals = Object.fromEntries(strengths.map((s) => [s.key, 0]));
      const parts = doses.map((part) => {
        stepAmount += part.dose * part.days;
        const dates = step.alt != null
          ? [0, 2, 4].filter((d) => part.offset + d < step.days).map((d) => MathProof.shortDate(DateUtils.addDays(startDate, part.offset + d))).join(", ") + (part.days > 3 ? "…" : "")
          : "";
        const every = step.alt != null ? 2 : 1;
        const allDates = Array.from({ length: part.days }, (_, i) => DateUtils.addDays(startDate, part.offset + i * every));
        part = { ...part, allDates };
        if (!counted) return { ...part, dates, lines: [] };
        const allocation = Strengths.allocateDose(part.dose, ScheduleLogic.strengthsForDay(step.start + part.offset, inputs), { allowPartialTablets: inputs.allowPartialTablets });
        if (!NumberUtils.isNearZero(allocation.finalRemainder)) {
          inexactDays += part.days;
          return { ...part, dates, inexact: true, lines: [] };
        }
        const lines = allocation.allocations.filter((a) => a.count > 0).map((a) => {
          totals[a.key] += a.count * part.days;
          stepTotals[a.key] += a.count * part.days;
          return { key: a.key, strength: a.strength, perDay: a.count, total: a.count * part.days };
        });
        return { ...part, dates, lines };
      });
      stepDays += step.days;
      return { number: index + 1, ...step, startDate, parts, totals };
    });

    // Second, independent count: add up the calendar day by day.
    const calendarTotals = Object.fromEntries(strengths.map((s) => [s.key, 0]));
    let calendarAmount = 0;
    rows.forEach((row) => {
      calendarAmount += row.doseMg;
      if (!counted || row.warning) return;
      row.allocations.forEach((a) => { if (a.key in calendarTotals) calendarTotals[a.key] += a.count; });
    });
    const near = (a, b) => Math.abs(a - b) < 1e-6;
    const agree = near(stepAmount, calendarAmount) && stepDays === rows.length &&
      strengths.every((s) => near(stepTotals[s.key], calendarTotals[s.key]));
    return { inputs, counted, solution, noun, unit, strengths, steps, stepTotals, calendarTotals, stepAmount, calendarAmount, stepDays, calendarDays: rows.length, inexactDays, agree };
  },

  markup(proof) {
    const esc = Html.escape;
    const { inputs, noun, unit, strengths, steps } = proof;
    const Noun = noun.charAt(0).toUpperCase() + noun.slice(1);
    const many = strengths.length > 1;
    const drug = (inputs.drugName || "").trim();
    const label = (s) => `${Formatters.dose(s.strength ?? s.value)} ${noun}`;
    const amountText = (value) => `${MathProof.amount(value)} ${unit}`;
    const doseText = (value) => (proof.solution ? amountText(value) : Formatters.dose(value));
    const totalsText = (totals) => strengths.filter((s) => totals[s.key] > 0)
      .map((s) => `${MathProof.fraction(totals[s.key])} × ${Formatters.dose(s.value)}`).join(" + ");
    const first = steps[0]?.startDate;
    const last = proof.calendarDays ? DateUtils.addDays(inputs.taperStartDate, proof.calendarDays - 1) : null;
    const period = first && last ? `${Formatters.shortDateRange(first, last)} · ${proof.calendarDays} day${proof.calendarDays === 1 ? "" : "s"}` : "";
    const strengthsLine = proof.counted ? `${drug ? `${esc(drug)} ` : ""}${strengths.map((s) => esc(label(s))).join(" and ")}` : esc(drug);

    let head = "";
    if (proof.counted) {
      const needsRounding = strengths.some((s) => !Number.isInteger(Math.round(proof.calendarTotals[s.key] * 1000) / 1000));
      head += `<div class="math-dispense"><span>Dispense</span>${strengths.map((s) =>
        `<strong>${MathProof.fraction(proof.calendarTotals[s.key])} × ${drug ? `${esc(drug)} ` : ""}${esc(label(s))}</strong>`).join("")}
        ${needsRounding ? `<small>Includes partial ${esc(noun)}: round up when dispensing.</small>` : ""}</div>`;
      head += `<div class="math-check"><table><thead><tr><th scope="col">Counted</th>${strengths.map((s) => `<th scope="col" class="num">${esc(label(s))}</th>`).join("")}</tr></thead><tbody>
        <tr><td>Step by step</td>${strengths.map((s) => `<td class="num">${MathProof.fraction(proof.stepTotals[s.key])}</td>`).join("")}</tr>
        <tr><td>Day by day from the calendar</td>${strengths.map((s) => `<td class="num">${MathProof.fraction(proof.calendarTotals[s.key])}</td>`).join("")}</tr>
        <tr><td>Total ${esc(drug || "amount")}</td><td class="num" colspan="${strengths.length}">${strengths.filter((s) => proof.calendarTotals[s.key] > 0).map((s) => `(${MathProof.fraction(proof.calendarTotals[s.key])} × ${MathProof.amount(s.value)})`).join(" + ") || "0"} = ${esc(amountText(strengths.reduce((t, s) => t + proof.calendarTotals[s.key] * s.value, 0)))}</td></tr>
      </tbody></table>`;
    } else {
      head += `<div class="math-check"><table><tbody>
        <tr><td>Total, step by step</td><td class="num">${esc(amountText(proof.stepAmount))}</td></tr>
        <tr><td>Total, day by day from the calendar</td><td class="num">${esc(amountText(proof.calendarAmount))}</td></tr>
      </tbody></table>`;
    }
    head += proof.agree
      ? `<p class="math-ok">✓ The two counts agree, so the arithmetic adds up.</p></div>`
      : `<p class="math-bad">The two counts don't agree. Don't dispense from this schedule: check the steps and generate it again.</p></div>`;
    if (proof.inexactDays) head += `<p class="math-warn">${proof.inexactDays} day${proof.inexactDays === 1 ? "" : "s"} can't be made exactly with the chosen strengths, so ${proof.inexactDays === 1 ? "it isn't" : "they aren't"} in the counts or the total above. Change the strengths or the dose for ${proof.inexactDays === 1 ? "that day" : "those days"}.</p>`;
    head += `<p class="math-note">This checks the math, not the prescription. Compare each step below with the prescription.</p>`;

    const stepHtml = steps.map((step, index) => {
      const rx = step.alt != null
        ? `${doseText(step.dose)} alternating with ${doseText(step.alt)} for ${step.days} day${step.days === 1 ? "" : "s"}`
        : `${doseText(step.dose)} daily for ${step.days} day${step.days === 1 ? "" : "s"}`;
      const summary = proof.counted ? (totalsText(step.totals) ? `${totalsText(step.totals)} ${noun}` : "Not counted") : amountText(step.parts.reduce((t, p) => t + p.dose * p.days, 0));
      let body = step.alt != null ? `<p class="math-first">Starts with ${esc(doseText(step.dose))} on day 1 (${esc(MathProof.shortDate(step.startDate))})</p>` : "";
      if (proof.counted) {
        const rowsHtml = step.parts.map((part) => {
          // In an alternating step, show each dose's days out of the step's total ("7 (out of 14)").
          const tip = esc(MathProof.tipFor(part, doseText(part.dose)));
          const daysCell = `<span class="math-tip-target" tabindex="0" data-tip="${tip}">${part.days}${step.alt != null ? ` <span class="math-of">(out of ${step.days} days)</span>` : ""}</span>`;
          const doseCell = (lines) => `<td>${esc(doseText(part.dose))}${lines}${part.dates ? `<span class="math-dates"><span class="math-tip-target" tabindex="0" data-tip="${tip}">${esc(part.dates)} (${part.days} day${part.days === 1 ? "" : "s"})</span></span>` : ""}</td>`;
          if (part.inexact) return `<tr>${doseCell("")}<td colspan="3" class="math-inexact">Can't be made exactly with the chosen strengths: not counted</td></tr>`;
          const made = " = " + part.lines.map((l) => `${MathProof.fraction(l.perDay)} × ${Formatters.dose(l.strength)}`).join(" + ");
          // One row per dose. With several strengths, each strength stacks inside the cell ("1 × 100 mg" over "1 × 50 mg").
          const stack = (values) => (many
            ? `<span class="math-stack">${values.map(([count, strength]) => `<span>${MathProof.fraction(count)} × ${esc(Formatters.dose(strength))}</span>`).join("")}</span>`
            : MathProof.fraction(values[0]?.[0] ?? 0));
          return `<tr>${doseCell(esc(made))}<td class="num" data-label="${esc(Noun)} per day">${stack(part.lines.map((l) => [l.perDay, l.strength]))}</td><td class="num" data-label="Days">${daysCell}</td><td class="num" data-label="Total ${esc(noun)}">${stack(part.lines.map((l) => [l.total, l.strength]))}</td></tr>`;
        }).join("");
        const used = strengths.filter((s) => step.totals[s.key] > 0);
        const totalCell = !used.length ? "0" : many
          ? `<span class="math-stack">${used.map((s) => `<span>${MathProof.fraction(step.totals[s.key])} × ${esc(Formatters.dose(s.value))}</span>`).join("")}</span>`
          : `${MathProof.fraction(step.totals[used[0].key])} × ${esc(Formatters.dose(used[0].value))}`;
        body += `<div class="math-table-wrap"><table class="math-table"><thead><tr><th scope="col">Dose</th><th scope="col" class="num">${esc(Noun)} per day</th><th scope="col" class="num">Days</th><th scope="col" class="num">Total ${esc(noun)}</th></tr></thead>
          <tbody>${rowsHtml}<tr class="math-step-total"><td>Step ${step.number} total</td><td class="math-empty"></td><td class="num" data-label="Days">${step.days}</td><td class="num" data-label="Total ${esc(noun)}">${totalCell}</td></tr></tbody></table></div>`;
      } else {
        body += `<div class="math-table-wrap"><table class="math-table"><thead><tr><th scope="col">Dose</th><th scope="col" class="num">Days</th><th scope="col" class="num">Total</th></tr></thead><tbody>${step.parts.map((part) =>
          `<tr><td>${esc(doseText(part.dose))}${part.dates ? `<span class="math-dates"><span class="math-tip-target" tabindex="0" data-tip="${esc(MathProof.tipFor(part, doseText(part.dose)))}">${esc(part.dates)}</span></span>` : ""}</td><td class="num"><span class="math-tip-target" tabindex="0" data-tip="${esc(MathProof.tipFor(part, doseText(part.dose)))}">${part.days}${step.alt != null ? ` <span class="math-of">(out of ${step.days} days)</span>` : ""}</span></td><td class="num">${esc(amountText(part.dose * part.days))}</td></tr>`).join("")}</tbody></table></div>`;
      }
      return `<details class="math-step"${index === 0 ? " open" : ""}><summary><span class="math-step-rx">Step ${step.number}: ${esc(rx)}<small>${esc(MathProof.range(step.startDate, step.days))}</small></span><span class="math-step-sum">${esc(summary)}</span></summary>${body}</details>`;
    }).join("");

    let overall = "";
    if (proof.counted && steps.length > 1) {
      overall = `<div class="math-table-wrap"><table class="math-table math-overall"><thead><tr><th scope="col">Whole taper</th>${strengths.map((s) => `<th scope="col" class="num">${esc(label(s))}</th>`).join("")}</tr></thead><tbody>
        ${steps.map((step) => `<tr><td>Step ${step.number}</td>${strengths.map((s) => `<td class="num">${MathProof.fraction(step.totals[s.key])}</td>`).join("")}</tr>`).join("")}
        <tr class="math-step-total"><td>Total</td>${strengths.map((s) => `<td class="num">${MathProof.fraction(proof.stepTotals[s.key])}</td>`).join("")}</tr></tbody></table></div>`;
    }
    return `<p class="math-sub">${strengthsLine ? `${strengthsLine} · ` : ""}${esc(period)}</p>${head}<div class="math-steps">${stepHtml}</div>${overall}`;
  },

  update(ok) {
    const section = document.getElementById("math-proof");
    const body = document.getElementById("math-proof-body");
    if (!section || !body) return;
    if (!ok) { section.hidden = true; body.innerHTML = ""; return; }
    const { inputs, errors } = InputFactory.create();
    if (errors.length) { section.hidden = true; return; }
    const rows = ScheduleLogic.generateScheduleRows(inputs);
    if (!rows.length) { section.hidden = true; return; }
    const proof = MathProof.build(inputs, rows);
    body.innerHTML = MathProof.markup(proof);
    const lead = document.getElementById("math-proof-lead");
    if (lead) lead.textContent = proof.counted ? `How the ${proof.noun} add up, step by step.` : "How the total adds up, step by step.";
    section.hidden = false;
  },
};

// One floating pop-up for the date lists (tables scroll sideways, so a CSS pop-up would be cut off).
{
  const tip = document.createElement("div");
  tip.className = "math-tip";
  tip.setAttribute("role", "tooltip");
  tip.id = "math-tip";
  tip.hidden = true;
  document.body.append(tip);
  let current = null;
  const show = (target) => {
    if (!target?.dataset.tip) return;
    current = target;
    tip.textContent = target.dataset.tip;
    tip.hidden = false;
    target.setAttribute("aria-describedby", "math-tip");
    const box = target.getBoundingClientRect();
    const width = tip.offsetWidth;
    const left = Math.max(8, Math.min(window.innerWidth - width - 8, box.left + box.width / 2 - width / 2));
    const above = box.top - tip.offsetHeight - 8;
    tip.style.left = `${left}px`;
    tip.style.top = `${above > 8 ? above : box.bottom + 8}px`;
  };
  const hide = () => {
    current?.removeAttribute("aria-describedby");
    current = null;
    tip.hidden = true;
  };
  const host = () => document.getElementById("math-proof-body");
  document.addEventListener("mouseover", (event) => {
    const target = event.target.closest?.(".math-tip-target");
    if (target && host()?.contains(target)) show(target);
    else if (current && !event.target.closest?.(".math-tip")) hide();
  });
  document.addEventListener("focusin", (event) => {
    const target = event.target.closest?.(".math-tip-target");
    if (target) show(target); else hide();
  });
  document.addEventListener("click", (event) => {
    const target = event.target.closest?.(".math-tip-target");
    if (target) { current === target && !tip.hidden ? hide() : show(target); return; }
    if (!event.target.closest?.(".math-tip")) hide();
  });
  document.addEventListener("keydown", (event) => { if (event.key === "Escape") hide(); });
  window.addEventListener("scroll", hide, { passive: true });
  window.addEventListener("resize", hide);
}

{
  const baseRender = AppController.render;
  AppController.render = function (...args) {
    const ok = baseRender.apply(this, args);
    try { MathProof.update(ok); } catch (error) { console.error(error); document.getElementById("math-proof")?.setAttribute("hidden", ""); }
    return ok;
  };
}
