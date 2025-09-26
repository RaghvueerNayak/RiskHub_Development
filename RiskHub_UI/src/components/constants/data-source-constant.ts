export const getValidValidationTypes = (dataType) => {
  switch (dataType) {
    case "integer":
    case "float":
    case "double":
    case "decimal":
      case "BigInteger":
      return [
        { value: "range", label: "Numeric Range" },
        { value: "choices", label: "List of Values" },
      ];
    case "string":
      return [
        { value: "length", label: "Maximum Length" },
        { value: "choices", label: "List of Values" },
        { value: "regex", label: "Regex Pattern" },
      ];
    case "datetime":
      return [{ value: "dateRange", label: "Date Range" }];
    case "boolean":
    default:
      return [];
  }
};

export const dataActivityOptionsList = [
  { id: "insert", label: "Insert" },
  { id: "update", label: "Update" },
  { id: "delete", label: "Delete" },
  { id: "view", label: "View / ReadOnly" },
];

export const getCategoryColor = (
      category: string,
      type: "border" | "bg" | "text"
    ): string => {
      const colorMap = {
        "File Based": { bg: "#e8f5e9", border: "#a5d6a7", text: "#2e7d32" },
        Database: { bg: "#e3f2fd", border: "#90caf9", text: "#1565c0" },
        API: { bg: "#f3e5f5", border: "#ce93d8", text: "#6a1b9a" },
        "Event Based": { bg: "#fff3e0", border: "#ffcc80", text: "#e65100" },
      };
      const defaultColors = {
        bg: "#f5f5f5",
        border: "#e0e0e0",
        text: "#424242",
      };
      const selected = colorMap[category] || defaultColors;
      if (type === "bg") return selected.bg;
      if (type === "border") return selected.border;
      if (type === "text") return selected.text;
      return defaultColors.bg;
    };