import os
from typing import Protocol, Any
import google.generativeai as genai

class LLMClient(Protocol):
    def complete_json(self, prompt: str | list[Any], *, temperature: float) -> str:
        ...

class GeminiClient:
    """Client for Google Gemini API."""
    def __init__(self, model_name: str, api_key: str | None = None) -> None:
        self.model_name = model_name
        key = api_key or os.getenv("GEMINI_API_KEY")
        if not key:
            raise ValueError("GEMINI_API_KEY is required but not provided.")
            
        genai.configure(api_key=key)
            
        self.model = genai.GenerativeModel(
            model_name=self.model_name,
            generation_config=genai.GenerationConfig(
                response_mime_type="application/json"
            )
        )

    def complete_json(self, prompt: str | list[Any], *, temperature: float) -> str:
        resp = self.model.generate_content(
            prompt,
            generation_config=genai.GenerationConfig(
                temperature=temperature,
                response_mime_type="application/json"
            )
        )
        return resp.text
