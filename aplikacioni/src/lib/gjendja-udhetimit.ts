export type Kerkese = {
  id: number;
  statusi: "ne_pritje" | "pranuar";
  emri: string;
};

export type GjendjaUdhetimit = {
  vende: number;
  pronar: boolean;
  mundTeKerkoje: boolean;
  kerkesat: Kerkese[];
};
