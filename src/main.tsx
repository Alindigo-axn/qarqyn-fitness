import { createRoot } from "react-dom/client"
import FitnessClubLanding from "./landing"
import "./fonts.css"
import "./landing.css"

// Чтобы заявки уходили в CRM или Telegram-бота, передайте onLead:
//   <FitnessClubLanding onLead={(lead) => fetch("/api/lead", { method: "POST", body: JSON.stringify(lead) }).then((r) => r.ok)} />
createRoot(document.getElementById("root") as HTMLElement).render(<FitnessClubLanding />)
