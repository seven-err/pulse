import { Routes, Route } from "react-router";
import { WelcomeScreen } from "../screens/WelcomeScreen";
import { SchoolAccessScreen } from "../screens/SchoolAccessScreen";
import { HomeScreen } from "../screens/HomeScreen";
import { SendLetterScreen } from "../screens/SendLetterScreen";
import { LetterPreviewScreen } from "../screens/LetterPreviewScreen";
import { SendSuccessScreen } from "../screens/SendSuccessScreen";
import { InboxScreen } from "../screens/InboxScreen";
import { OpenLetterScreen } from "../screens/OpenLetterScreen";
import { PublicWallScreen } from "../screens/PublicWallScreen";
import { SentLettersScreen } from "../screens/SentLettersScreen";
import { ProfileScreen } from "../screens/ProfileScreen";
import { ReportMessageScreen } from "../screens/ReportMessageScreen";
import { ModerationNoticeScreen } from "../screens/ModerationNoticeScreen";
import { AdminDashboardScreen } from "../screens/AdminDashboardScreen";
import { AdminReportsScreen } from "../screens/AdminReportsScreen";
import { AdminWallScreen } from "../screens/AdminWallScreen";
import { AdminLoginScreen } from "../screens/AdminLoginScreen";
import { HowItWorksScreen } from "../screens/HowItWorksScreen";
import { NotFoundScreen } from "../screens/NotFoundScreen";

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<WelcomeScreen />} />
      <Route path="/school-access" element={<SchoolAccessScreen />} />
      <Route path="/how-it-works" element={<HowItWorksScreen />} />
      <Route path="/home" element={<HomeScreen />} />

      <Route path="/send" element={<SendLetterScreen />} />
      <Route path="/send/preview" element={<LetterPreviewScreen />} />
      <Route path="/send/success" element={<SendSuccessScreen />} />

      <Route path="/inbox" element={<InboxScreen />} />
      <Route path="/inbox/:id" element={<OpenLetterScreen />} />

      <Route path="/wall" element={<PublicWallScreen />} />
      <Route path="/sent" element={<SentLettersScreen />} />
      <Route path="/letter/:id" element={<OpenLetterScreen />} />
      <Route path="/profile" element={<ProfileScreen />} />

      <Route path="/report/:id" element={<ReportMessageScreen />} />
      <Route path="/moderation" element={<ModerationNoticeScreen />} />

      <Route path="/admin/login" element={<AdminLoginScreen />} />
      <Route path="/admin" element={<AdminDashboardScreen />} />
      <Route path="/admin/wall" element={<AdminWallScreen />} />
      <Route path="/admin/reports" element={<AdminReportsScreen />} />

      <Route path="*" element={<NotFoundScreen />} />
    </Routes>
  );
}
