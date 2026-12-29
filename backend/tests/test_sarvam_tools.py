import unittest
from unittest.mock import patch

from fastapi.testclient import TestClient

from app.config import settings
from app.main import app
from app.services import sarvam_tools


class SarvamIntegrationEndpointTests(unittest.TestCase):
    def setUp(self) -> None:
        self.client = TestClient(app)

    def test_translation_validates_and_calls_mayura(self) -> None:
        with patch("app.api.routes.sarvam_tools.service.translate_text") as translate:
            translate.return_value = {
                "model": "mayura:v1",
                "translated_text": "నమస్కారం",
                "source_language_code": "en-IN",
            }
            response = self.client.post(
                "/api/v1/sarvam/translate",
                json={"text": "Hello", "target_language_code": "te-IN"},
            )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["model"], "mayura:v1")
        translate.assert_called_once()

    def test_translation_rejects_extra_fields(self) -> None:
        response = self.client.post(
            "/api/v1/sarvam/translate",
            json={"text": "Hello", "unexpected": "value"},
        )
        self.assertEqual(response.status_code, 422)

    def test_missing_key_returns_setup_error(self) -> None:
        with patch.object(settings, "sarvam_api_key", None):
            response = self.client.post(
                "/api/v1/sarvam/text-to-speech",
                json={"text": "Your next learning step is Python."},
            )
        self.assertEqual(response.status_code, 503)

    def test_semantic_match_uses_query_and_document_prefixes(self) -> None:
        def vector(first: float, second: float) -> list[float]:
            return [first, second] + [0.0] * 766

        fake_vectors = [
            {"embedding": vector(1.0, 0.0)},
            {"embedding": vector(0.9, 0.1)},
            {"embedding": vector(0.0, 1.0)},
        ]
        with patch("app.services.sarvam_tools._post_json") as post:
            post.return_value = {"data": fake_vectors}
            result = sarvam_tools.semantic_match("AI internship", ["ML internship", "Cooking class"], 2)
        payload = post.call_args.args[1]
        self.assertEqual(payload["model"], "embeddinggemma-2")
        self.assertTrue(payload["input"][0].startswith("task: search result | query: "))
        self.assertTrue(payload["input"][1].startswith("title: none | text: "))
        self.assertEqual(result["matches"][0]["index"], 0)


if __name__ == "__main__":
    unittest.main()
