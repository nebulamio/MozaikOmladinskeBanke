import { z } from "zod";

// Zod inače proba `new Function`, što CSP u produkciji odbija i prijavljuje kao prekršaj.
z.config({ jitless: true });
