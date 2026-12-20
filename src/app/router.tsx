import { Route, Routes } from "react-router-dom";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { AddressesPage, LoginPage, ProfilePage, RegisterPage } from "@/pages/AccountPages";
import { CartPage } from "@/pages/CartPage";
import { CatalogPage } from "@/pages/CatalogPage";
import { CategoriesPage } from "@/pages/CategoriesPage";
import { CheckoutPage } from "@/pages/CheckoutPage";
import { HomePage } from "@/pages/HomePage";
import { AboutPage, ContactPage, PrivacyPage, ShippingPage, TermsPage } from "@/pages/InfoPages";
import { AccountOrdersPage, ConfirmationPage, TrackOrderPage } from "@/pages/OrderPages";
import { ProductPage } from "@/pages/ProductPage";
import {
  AdminCategoriesPage,
  AdminCustomersPage,
  AdminDashboard,
  AdminGate,
  AdminManufacturersPage,
  AdminOrderDetailPage,
  AdminOrdersPage,
  AdminProductFormPage,
  AdminProductsPage,
  AdminPromotionsPage,
  AdminSettingsPage,
  AdminShippingPage,
  AdminStockPage,
} from "@/pages/admin/AdminApp";

export function AppRouter() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/catalogue" element={<CatalogPage />} />
        <Route path="/categories" element={<CategoriesPage />} />
        <Route path="/produit/:slug" element={<ProductPage />} />
        <Route path="/adegso" element={<CatalogPage preset="adegso" />} />
        <Route path="/qawi" element={<CatalogPage preset="qawi" />} />
        <Route path="/promotions" element={<CatalogPage titleKey="promotions" preset="promotions" />} />
        <Route path="/nouveautes" element={<CatalogPage titleKey="news" preset="nouveautes" />} />
        <Route path="/panier" element={<CartPage />} />
        <Route path="/commande" element={<CheckoutPage />} />
        <Route path="/commande-whatsapp" element={<CheckoutPage source="whatsapp" />} />
        <Route path="/confirmation/:token" element={<ConfirmationPage />} />
        <Route path="/suivi/:token" element={<TrackOrderPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/a-propos" element={<AboutPage />} />
        <Route path="/livraison" element={<ShippingPage />} />
        <Route path="/cgv" element={<TermsPage />} />
        <Route path="/confidentialite" element={<PrivacyPage />} />
        <Route path="/connexion" element={<LoginPage />} />
        <Route path="/inscription" element={<RegisterPage />} />
        <Route path="/compte" element={<ProfilePage />} />
        <Route path="/compte/commandes" element={<AccountOrdersPage />} />
        <Route path="/compte/adresses" element={<AddressesPage />} />
      </Route>
      <Route path="/admin" element={<AdminGate />}>
        <Route index element={<AdminDashboard />} />
        <Route path="produits" element={<AdminProductsPage />} />
        <Route path="produits/nouveau" element={<AdminProductFormPage />} />
        <Route path="produits/:id" element={<AdminProductFormPage />} />
        <Route path="categories" element={<AdminCategoriesPage />} />
        <Route path="fabricants" element={<AdminManufacturersPage />} />
        <Route path="promotions" element={<AdminPromotionsPage />} />
        <Route path="commandes" element={<AdminOrdersPage />} />
        <Route path="commandes/:id" element={<AdminOrderDetailPage />} />
        <Route path="clients" element={<AdminCustomersPage />} />
        <Route path="stocks" element={<AdminStockPage />} />
        <Route path="livraisons" element={<AdminShippingPage />} />
        <Route path="parametres" element={<AdminSettingsPage />} />
      </Route>
    </Routes>
  );
}
