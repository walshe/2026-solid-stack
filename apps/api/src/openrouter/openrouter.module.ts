// Called only from Services (see claude.md, Decision 7) — never wire this
// directly into a controller that forwards raw client input to the LLM unchecked.
import { Module } from "@nestjs/common";
import { OpenRouterService } from "./openrouter.service";

@Module({
  providers: [OpenRouterService],
  exports: [OpenRouterService],
})
export class OpenRouterModule {}
