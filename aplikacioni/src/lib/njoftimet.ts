export type Njoftimi = {
  id: number;
  kerkesa_id: number;
  udhetimi_id: string;
  lloji: "pranuar";
  created_at: string;
  read_at: string | null;
};

export type KerkesaNgaNjoftimi = {
  id: number;
  kerkesa_id: number;
  udhetimi_id: string;
  read_at: string;
  statusi: "pranuar" | "ne_pritje";
  nisja: string;
  destinacioni: string;
  ora: string;
  vende: number;
};
