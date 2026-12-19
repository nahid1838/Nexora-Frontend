import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/marketplace/LegalPage";

const description =
  "Your account responsibilities today and the rules we plan to use for buying and selling digital products.";

export const metadata: Metadata = {
  title: "Terms and Conditions | Nexora",
  description,
};

const sections = [
  {
    id: "your-account",
    title: "Your account",
    content: (
      <>
        <p>
          You can register and sign in now. New accounts start with the Buyer
          role. Your role and account status determine which areas of Nexora you
          can use.
        </p>
        <p>
          Use an email address you control, keep your sign-in details private
          and sign out on shared devices. Only access your own account. See our{" "}
          <Link href="/privacy-policy">Privacy Policy</Link> for how we handle
          profile information and sign-in sessions.
        </p>
      </>
    ),
  },
  {
    id: "products",
    title: "Digital products",
    content: (
      <>
        <p>
          When the marketplace opens, creators will be able to offer digital
          files such as website templates and illustration packs. Sellers
          should describe the files accurately and use previews that show what
          buyers will receive.
        </p>
        <p>
          Before buying, check the file format, software requirements and
          price. For example, a template may need a specific design app to edit.
          Product licensing and refund terms are still under review.
        </p>
      </>
    ),
  },
  {
    id: "sellers",
    title: "Selling on Nexora",
    content: (
      <>
        <p>
          Buyers will need admin approval to become sellers. An admin will
          also review each product before it appears publicly. Sellers will
          only be able to manage their own listings.
        </p>
        <p>
          For each verified sale, the seller will earn 90% of the sale amount
          and Nexora will keep 10% as a platform commission.
        </p>
      </>
    ),
  },
  {
    id: "purchases",
    title: "Purchases and downloads",
    content: (
      <p>
        At checkout, buyers will be able to review the items, discounts and
        final total before paying. Nexora will verify payment before making
        private files available. Only the account that made the verified
        purchase will be able to download those files.
      </p>
    ),
  },
  {
    id: "reviews",
    title: "Product reviews",
    content: (
      <p>
        After a verified purchase, buyers will be able to leave one review
        per product and edit or delete their own review. Sellers won’t be
        able to review their own products or change customer reviews.
      </p>
    ),
  },
];

export default function TermsAndConditionsPage() {
  return (
    <LegalPage
      title="Terms and Conditions"
      description={description}
      notice="Accounts are available now. Seller applications, purchases, downloads and reviews are planned features."
      sections={sections}
    />
  );
}
