import unittest

from sqlmodel import Session, SQLModel, create_engine

from products.models import Product
from products.services import get_all_products


class ProductSearchTests(unittest.TestCase):
    def setUp(self):
        self.engine = create_engine("sqlite://")
        SQLModel.metadata.create_all(self.engine)
        self.session = Session(self.engine)
        self.session.add_all(
            [
                Product(
                    product_name="Rose Lipstick",
                    brand="Bloom",
                    price=12,
                    category="Makeup",
                ),
                Product(
                    product_name="Rose Serum",
                    brand="Glow",
                    price=20,
                    category="Skin Care",
                ),
                Product(
                    product_name="Lip Balm",
                    brand="Bloom",
                    price=5,
                    category="Makeup",
                ),
            ]
        )
        self.session.commit()

    def tearDown(self):
        self.session.close()
        self.engine.dispose()

    def test_multiple_terms_support_and_or_logic(self):
        all_terms = get_all_products(self.session, q="rose bloom", logic="and")
        any_term = get_all_products(self.session, q="rose bloom", logic="or")

        self.assertEqual(all_terms["total"], 1)
        self.assertEqual(all_terms["items"][0].product_name, "Rose Lipstick")
        self.assertEqual(any_term["total"], 3)


if __name__ == "__main__":
    unittest.main()
