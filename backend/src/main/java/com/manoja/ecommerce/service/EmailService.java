package com.manoja.ecommerce.service;

import com.manoja.ecommerce.entity.Order;
import com.manoja.ecommerce.entity.OrderItem;
import com.manoja.ecommerce.entity.User;
import jakarta.mail.internet.MimeMessage;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${app.mail.from}")
    private String fromEmail;

    public EmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    @Async
    public void sendOrderConfirmation(Order order, String toEmail, String fullName) {
        try {
            String html = buildEmailHtml(order, fullName);

            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(fromEmail);
            helper.setTo(toEmail);
            helper.setSubject("✅ Order Confirmed #" + order.getId() + " — ShopEase");
            helper.setText(html, true);
            mailSender.send(message);
        } catch (Exception e) {
            System.err.println("Failed to send email: " + e.getMessage());
        }
    }

    @Async
    public void sendSellerOrderNotification(Order order, User seller) {
        // Only include items belonging to this seller
        List<OrderItem> sellerItems = order.getItems().stream()
                .filter(i -> i.getProduct().getSeller() != null &&
                             i.getProduct().getSeller().getId().equals(seller.getId()))
                .collect(Collectors.toList());

        if (sellerItems.isEmpty()) return;

        BigDecimal sellerTotal = sellerItems.stream()
                .map(i -> i.getPriceAtPurchase().multiply(BigDecimal.valueOf(i.getQuantity())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        try {
            StringBuilder rows = new StringBuilder();
            for (OrderItem item : sellerItems) {
                rows.append("""
                    <tr>
                      <td style="padding:10px 16px;border-bottom:1px solid #f1f5f9;">%s</td>
                      <td style="padding:10px 16px;border-bottom:1px solid #f1f5f9;text-align:center;">%d</td>
                      <td style="padding:10px 16px;border-bottom:1px solid #f1f5f9;text-align:right;font-weight:600;">Rs. %s</td>
                    </tr>""".formatted(
                        item.getProduct().getName(), item.getQuantity(),
                        item.getPriceAtPurchase().multiply(BigDecimal.valueOf(item.getQuantity()))));
            }

            String html = """
                <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;background:#f8fafc;padding:24px;">
                  <div style="background:linear-gradient(135deg,#0f172a,#1e3a5f);border-radius:12px 12px 0 0;padding:28px 32px;text-align:center;">
                    <h1 style="color:#f97316;margin:0;font-size:28px;">🛒 ShopEase</h1>
                    <p style="color:#94a3b8;margin:8px 0 0;font-size:14px;">New order for your products!</p>
                  </div>
                  <div style="background:#fff;padding:28px 32px;">
                    <h2 style="color:#0f172a;font-size:20px;margin:0 0 4px;">Hi %s! 🎉</h2>
                    <p style="color:#6b7280;font-size:14px;margin:0 0 24px;">You have a new order. Please prepare the items for shipment.</p>
                    <div style="background:#fff7ed;border:1.5px solid #f97316;border-radius:10px;padding:16px 20px;margin-bottom:24px;">
                      <p style="margin:0;font-size:13px;color:#9a3412;">
                        📦 <strong>Order #%d</strong> &nbsp;|&nbsp;
                        📍 <strong>%s</strong> &nbsp;|&nbsp;
                        🕐 <strong>%s</strong>
                      </p>
                    </div>
                    <table style="width:100%%;border-collapse:collapse;margin-bottom:20px;">
                      <thead>
                        <tr style="background:#f8fafc;">
                          <th style="padding:10px 16px;text-align:left;font-size:13px;color:#6b7280;">Product</th>
                          <th style="padding:10px 16px;text-align:center;font-size:13px;color:#6b7280;">Qty</th>
                          <th style="padding:10px 16px;text-align:right;font-size:13px;color:#6b7280;">Revenue</th>
                        </tr>
                      </thead>
                      <tbody>%s</tbody>
                    </table>
                    <div style="text-align:right;border-top:2px solid #f1f5f9;padding-top:16px;">
                      <span style="font-size:18px;font-weight:800;color:#0f172a;">Your Earnings: Rs. %s</span>
                    </div>
                  </div>
                  <div style="background:#f8fafc;border-radius:0 0 12px 12px;padding:20px 32px;text-align:center;">
                    <p style="color:#94a3b8;font-size:12px;margin:0;">© 2026 ShopEase Seller Portal</p>
                  </div>
                </div>""".formatted(
                    seller.getFullName(), order.getId(), order.getShippingAddress(),
                    order.getCreatedAt().toString().replace("T", " ").substring(0, 16),
                    rows.toString(), sellerTotal);

            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(fromEmail);
            helper.setTo(seller.getEmail());
            helper.setSubject("🛍️ New Order #" + order.getId() + " — ShopEase Seller Portal");
            helper.setText(html, true);
            mailSender.send(message);
        } catch (Exception e) {
            System.err.println("Failed to send seller email: " + e.getMessage());
        }
    }

    private String buildEmailHtml(Order order, String fullName) {
        StringBuilder items = new StringBuilder();
        for (var item : order.getItems()) {
            items.append("""
                <tr>
                  <td style="padding:10px 16px; border-bottom:1px solid #f1f5f9;">%s</td>
                  <td style="padding:10px 16px; border-bottom:1px solid #f1f5f9; text-align:center;">%d</td>
                  <td style="padding:10px 16px; border-bottom:1px solid #f1f5f9; text-align:right; font-weight:600;">Rs. %s</td>
                </tr>
                """.formatted(
                    item.getProduct().getName(),
                    item.getQuantity(),
                    item.getPriceAtPurchase().multiply(new java.math.BigDecimal(item.getQuantity()))
            ));
        }

        return """
            <div style="font-family:Arial,sans-serif; max-width:600px; margin:0 auto; background:#f8fafc; padding:24px;">
              <div style="background:linear-gradient(135deg,#0f172a,#1e3a5f); border-radius:12px 12px 0 0; padding:28px 32px; text-align:center;">
                <h1 style="color:#f97316; margin:0; font-size:28px;">🛒 ShopEase</h1>
                <p style="color:#94a3b8; margin:8px 0 0; font-size:14px;">Your order is confirmed!</p>
              </div>

              <div style="background:#fff; padding:28px 32px;">
                <h2 style="color:#0f172a; font-size:20px; margin:0 0 4px;">Hi %s! 👋</h2>
                <p style="color:#6b7280; font-size:14px; margin:0 0 24px;">
                  Thank you for your order. We'll deliver it within <strong style="color:#f97316;">3 business days</strong>.
                </p>

                <div style="background:#fff7ed; border:1.5px solid #f97316; border-radius:10px; padding:16px 20px; margin-bottom:24px;">
                  <p style="margin:0; font-size:13px; color:#9a3412;">
                    📦 <strong>Order #%d</strong> &nbsp;|&nbsp;
                    📍 <strong>%s</strong> &nbsp;|&nbsp;
                    🕐 <strong>%s</strong>
                  </p>
                </div>

                <table style="width:100%%; border-collapse:collapse; margin-bottom:20px;">
                  <thead>
                    <tr style="background:#f8fafc;">
                      <th style="padding:10px 16px; text-align:left; font-size:13px; color:#6b7280; font-weight:600;">Product</th>
                      <th style="padding:10px 16px; text-align:center; font-size:13px; color:#6b7280; font-weight:600;">Qty</th>
                      <th style="padding:10px 16px; text-align:right; font-size:13px; color:#6b7280; font-weight:600;">Price</th>
                    </tr>
                  </thead>
                  <tbody>%s</tbody>
                </table>

                <div style="text-align:right; border-top:2px solid #f1f5f9; padding-top:16px;">
                  <span style="font-size:18px; font-weight:800; color:#0f172a;">Total: Rs. %s</span>
                </div>
              </div>

              <div style="background:#f8fafc; border-radius:0 0 12px 12px; padding:20px 32px; text-align:center;">
                <p style="color:#94a3b8; font-size:12px; margin:0;">
                  © 2026 ShopEase. Questions? Reply to this email.
                </p>
              </div>
            </div>
            """.formatted(
                fullName,
                order.getId(),
                order.getShippingAddress(),
                order.getCreatedAt().toString().replace("T", " ").substring(0, 16),
                items.toString(),
                order.getTotalAmount()
        );
    }
}
