import unittest

from pydantic import ValidationError

from auth.schemas import RegisterRequest


class RegisterRequestTests(unittest.TestCase):
    def test_password_must_be_at_least_eight_characters(self):
        with self.assertRaises(ValidationError):
            RegisterRequest(
                username="newuser",
                email="newuser@example.com",
                password="short",
            )


if __name__ == "__main__":
    unittest.main()
