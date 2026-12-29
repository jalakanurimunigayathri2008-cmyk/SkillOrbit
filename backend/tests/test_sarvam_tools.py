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

    def test_formal_translation_uses_sarvam_translate_model(self) -> None:
        with patch("app.services.sarvam_tools._post_json") as post:
            post.return_value = {"translated_text": "నమస్కారం"}
            result = sarvam_tools.translate_formally(
                "Welcome", source_language_code="en-IN", target_language_code="te-IN"
            )
        self.assertEqual(result["model"], "sarvam-translate:v1")
        self.assertEqual(post.call_args.args[0], "/translate")
        self.assertEqual(post.call_args.args[1]["model"], "sarvam-translate:v1")

    def test_transliteration_uses_script_conversion_endpoint(self) -> None:
        with patch("app.services.sarvam_tools._post_json") as post:
            post.return_value = {"transliterated_text": "namaskaram"}
            result = sarvam_tools.transliterate_text(
                "నమస్కారం", source_language_code="te-IN",
                target_language_code="en-IN", numerals_format="international",
                spoken_form=False,
            )
        self.assertEqual(result["api"], "sarvam-transliteration")
        self.assertEqual(post.call_args.args[0], "/transliterate")

    def test_language_identification_returns_language_and_script(self) -> None:
        with patch("app.services.sarvam_tools._post_json") as post:
            post.return_value = {"language_code": "te-IN", "script_code": "Telu"}
            result = sarvam_tools.identify_text_language("నమస్కారం")
        self.assertEqual(result["language_code"], "te-IN")
        self.assertEqual(result["script_code"], "Telu")
        self.assertEqual(post.call_args.args[0], "/text-lid")

    def test_career_assessment_uses_sarvam_prism_typed_decisions(self) -> None:
        with patch("app.services.sarvam_tools._post_json") as post:
            post.return_value = {
                "answers": {
                    "career_readiness": {"type": "score", "score": 2.4, "confidence": 0.8},
                    "next_focus": {"type": "choice", "choice": "build_project_proof", "confidence": 0.7},
                },
                "usage": {"input_tokens": 80, "output_tokens": 0},
            }
            result = sarvam_tools.assess_career_profile({
                "target_role": "AI Engineer",
                "current_skills": ["Python"],
                "experience_level": "beginner",
                "interests": ["Machine learning"],
                "project_evidence": "",
            })
        self.assertEqual(result["model"], "sarvam-prism")
        payload = post.call_args.args[1]
        self.assertEqual(payload["model"], "sarvam-prism")
        self.assertEqual(payload["questions"]["career_readiness"]["type"], "score")
        self.assertEqual(payload["questions"]["next_focus"]["type"], "choice")

    def test_formal_translation_route_validates_and_calls_service(self) -> None:
        with patch("app.api.routes.sarvam_tools.service.translate_formally") as translate:
            translate.return_value = {"model": "sarvam-translate:v1", "translated_text": "నమస్కారం"}
            response = self.client.post(
                "/api/v1/sarvam/translate/formal",
                json={"text": "Welcome", "source_language_code": "en-IN", "target_language_code": "te-IN"},
            )
        self.assertEqual(response.status_code, 200)
        translate.assert_called_once()

    def test_transliteration_route_calls_service(self) -> None:
        with patch("app.api.routes.sarvam_tools.service.transliterate_text") as convert:
            convert.return_value = {"transliterated_text": "namaskaram"}
            response = self.client.post(
                "/api/v1/sarvam/transliterate",
                json={"text": "నమస్కారం", "source_language_code": "te-IN", "target_language_code": "en-IN"},
            )
        self.assertEqual(response.status_code, 200)
        convert.assert_called_once()

    def test_language_detection_route_calls_service(self) -> None:
        with patch("app.api.routes.sarvam_tools.service.identify_text_language") as detect:
            detect.return_value = {"language_code": "te-IN", "script_code": "Telu"}
            response = self.client.post(
                "/api/v1/sarvam/language/detect",
                json={"text": "నమస్కారం"},
            )
        self.assertEqual(response.status_code, 200)
        detect.assert_called_once()

    def test_prism_career_route_calls_service(self) -> None:
        with patch("app.api.routes.sarvam_tools.service.assess_career_profile") as assess:
            assess.return_value = {
                "model": "sarvam-prism",
                "answers": {
                    "career_readiness": {"type": "score", "score": 2.0},
                    "next_focus": {"type": "choice", "choice": "build_project_proof"},
                },
            }
            response = self.client.post(
                "/api/v1/sarvam/career/decision",
                json={"target_role": "AI Engineer", "current_skills": ["Python"]},
            )
        self.assertEqual(response.status_code, 200)
        assess.assert_called_once()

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
