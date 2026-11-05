import Vendtakimi from "@/components/Vendtakimi";

const udhetimi = { id: "2", shoferi: "Dritoni", nisja: "Ferizaj", destinacioni: "Kolegji AAB", ora: "08:15" };

export default function Java08Test() {
  return (
    <main>
      <h1>RideShare · Vendtakimi</h1>
      <p>Arta · {udhetimi.nisja} → {udhetimi.destinacioni}</p>
      <p>{udhetimi.shoferi} · ID {udhetimi.id} · {udhetimi.ora}</p>
      <p>Faqe prove me të dhëna fiktive.</p>
      <Vendtakimi udhetimiId={udhetimi.id} />
    </main>
  );
}
