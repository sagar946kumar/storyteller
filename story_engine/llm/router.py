from dataclasses import dataclass, field

from story_engine.llm.client import LLMClient, GeminiClient
from story_engine.models.llm_contracts import LLMRole


# Gemini model mapping based on LLMRole complexity
GEMINI_MODEL_FOR_ROLE = {
    "planner": "gemini-2.5-flash",      # Complex reasoning & outlining
    "generator": "gemini-2.5-flash",  # Fast, highly creative writing
    "extractor": "gemini-2.5-flash",  # Fast model for basic JSON extraction
    "verifier": "gemini-2.5-flash",     # Complex reasoning for checking rules
}


@dataclass
class ModelRouter:
    clients: dict[LLMRole, LLMClient] = field(default_factory=dict)

    def __post_init__(self) -> None:
        """Initialize default Gemini clients for each role if not provided."""
        if not self.clients:
            # Initialize Gemini clients for all roles
            for role in ["planner", "generator", "extractor", "verifier"]:
                role_typed: LLMRole = role  # type: ignore
                try:
                    model = GEMINI_MODEL_FOR_ROLE[role]
                    self.clients[role_typed] = GeminiClient(model_name=model)
                except ValueError:
                    # API key not provided, skip initialization
                    pass

    def client_for(self, role: LLMRole) -> LLMClient | None:
        return self.clients.get(role)

    def with_client(self, role: LLMRole, client: LLMClient) -> "ModelRouter":
        next_clients = dict(self.clients)
        next_clients[role] = client
        return ModelRouter(next_clients)
