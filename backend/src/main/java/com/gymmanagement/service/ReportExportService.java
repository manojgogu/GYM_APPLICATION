package com.gymmanagement.service;

import com.gymmanagement.dto.dashboard.RevenuePoint;
import com.gymmanagement.dto.report.ReportResponse;
import com.gymmanagement.dto.report.ReportSummary;
import com.gymmanagement.entity.Membership;
import com.gymmanagement.repository.MembershipRepository;
import com.gymmanagement.repository.PaymentRepository;
import com.gymmanagement.util.MembershipStatusHelper;
import com.lowagie.text.Document;
import com.lowagie.text.Element;
import com.lowagie.text.FontFactory;
import com.lowagie.text.PageSize;
import com.lowagie.text.Paragraph;
import com.lowagie.text.Phrase;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.awt.Color;
import java.io.ByteArrayOutputStream;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.util.List;

/**
 * Builds CSV and PDF exports for the Reports page.
 */
@Service
@RequiredArgsConstructor
public class ReportExportService {

    private final ReportService reportService;
    private final MembershipRepository membershipRepository;
    private final PaymentRepository paymentRepository;
    private final CurrentUserService currentUserService;

    public byte[] csv(LocalDate from, LocalDate to) {
        StringBuilder sb = new StringBuilder();
        ReportResponse report = reportService.buildReport(from, to);
        String gymName = currentUserService.gym().getName();

        sb.append("Gym Management Report,").append(gymName).append('\n');
        sb.append("Period,").append(from == null ? "Default" : from).append(" to ")
                .append(to == null ? "Default" : to).append("\n\n");

        sb.append("Summary\nMetric,Value\n");
        ReportSummary s = report.summary();
        appendRow(sb, "Total Members", s.totalMembers());
        appendRow(sb, "Active Members", s.activeMembers());
        appendRow(sb, "Expired Members", s.expiredMembers());
        appendRow(sb, "New Members", s.newMembers());
        appendRow(sb, "Revenue (period)", s.monthlyRevenue());
        appendRow(sb, "Revenue (year)", s.yearlyRevenue());
        appendRow(sb, "Payments (period)", s.totalPayments());
        appendRow(sb, "Average Payment", s.averagePayment());
        sb.append('\n');

        sb.append("Plan Statistics\nPlan,Active Memberships,Total Memberships,Revenue\n");
        report.planStats().forEach(p ->
                sb.append(csv(p.planName())).append(',').append(p.activeMemberships()).append(',')
                        .append(p.totalMemberships()).append(',').append(p.revenue()).append('\n'));
        sb.append('\n');

        sb.append("Payment Methods\nMethod,Count,Amount\n");
        report.paymentMethodStats().forEach(m ->
                sb.append(csv(m.paymentMethod())).append(',').append(m.count()).append(',')
                        .append(m.amount()).append('\n'));
        sb.append('\n');

        LocalDate start = from == null ? LocalDate.now().withDayOfMonth(1) : from;
        LocalDate end = to == null ? LocalDate.now() : to;
        LocalDate today = LocalDate.now();

        sb.append("Memberships in period\nCode,Name,Phone,Plan,Start,Expiry,Amount,Status\n");
        List<Membership> memberships =
                membershipRepository.findByGymIdAndStartDateBetweenOrderByStartDateDesc(
                        currentUserService.gymId(), start, end);
        for (Membership m : memberships) {
            sb.append(csv(m.getMember().getMemberCode())).append(',')
                    .append(csv(m.getMember().getFullName())).append(',')
                    .append(csv(m.getMember().getPhone())).append(',')
                    .append(csv(m.getPlan().getName())).append(',')
                    .append(m.getStartDate()).append(',')
                    .append(m.getExpiryDate()).append(',')
                    .append(m.getAmount()).append(',')
                    .append(MembershipStatusHelper.computeStatus(m, today)).append('\n');
        }
        sb.append('\n');

        sb.append("Payments in period\nCode,Member,Date,Method,Amount,Received By\n");
        paymentRepository.findByGymIdAndPaymentDateBetweenOrderByPaymentDateDesc(
                        currentUserService.gymId(), start, end)
                .forEach(p -> sb.append(csv(p.getTransactionReference())).append(',')
                        .append(csv(p.getMember().getFullName())).append(',')
                        .append(p.getPaymentDate()).append(',')
                        .append(p.getPaymentMethod()).append(',')
                        .append(p.getAmount()).append(',')
                        .append(p.getReceivedBy() == null ? "System" : csv(p.getReceivedBy().getName()))
                        .append('\n'));

        return sb.toString().getBytes(StandardCharsets.UTF_8);
    }

    public byte[] pdf(LocalDate from, LocalDate to) {
        try {
            ReportResponse report = reportService.buildReport(from, to);
            String gymName = currentUserService.gym().getName();

            ByteArrayOutputStream out = new ByteArrayOutputStream();
            Document document = new Document(PageSize.A4, 36, 36, 36, 36);
            PdfWriter.getInstance(document, out);
            document.open();

            Paragraph title = new Paragraph(gymName + " - Management Report",
                    FontFactory.getFont(FontFactory.HELVETICA_BOLD, 16));
            title.setAlignment(Element.ALIGN_LEFT);
            document.add(title);
            document.add(new Paragraph("Period: " + (from == null ? "Default" : from) + " to "
                    + (to == null ? "Default" : to)));

            ReportSummary s = report.summary();
            document.add(new Paragraph(" "));
            PdfPTable summary = new PdfPTable(new float[]{3, 2});
            summary.setWidthPercentage(100);
            addHeaderRow(summary, "Metric", "Value");
            addKeyValue(summary, "Total Members", s.totalMembers());
            addKeyValue(summary, "Active Members", s.activeMembers());
            addKeyValue(summary, "Expired Members", s.expiredMembers());
            addKeyValue(summary, "New Members", s.newMembers());
            addKeyValue(summary, "Revenue (period)", "₹" + s.monthlyRevenue());
            addKeyValue(summary, "Revenue (year)", "₹" + s.yearlyRevenue());
            addKeyValue(summary, "Payments (period)", s.totalPayments());
            addKeyValue(summary, "Average Payment", "₹" + s.averagePayment());
            document.add(summary);

            document.add(new Paragraph(" "));
            document.add(new Paragraph("Monthly Revenue",
                    FontFactory.getFont(FontFactory.HELVETICA_BOLD, 12)));
            PdfPTable revenue = new PdfPTable(new float[]{2, 2});
            revenue.setWidthPercentage(100);
            addHeaderRow(revenue, "Month", "Amount");
            for (RevenuePoint point : report.monthlyRevenue()) {
                addRow(revenue, point.period(), "₹" + point.revenue());
            }
            document.add(revenue);

            document.add(new Paragraph(" "));
            document.add(new Paragraph("Payment Methods",
                    FontFactory.getFont(FontFactory.HELVETICA_BOLD, 12)));
            PdfPTable methods = new PdfPTable(new float[]{2, 1, 2});
            methods.setWidthPercentage(100);
            addHeaderRow(methods, "Method", "Count", "Amount");
            report.paymentMethodStats().forEach(m ->
                    addRow(methods, m.paymentMethod(), String.valueOf(m.count()), "₹" + m.amount()));
            document.add(methods);

            document.close();
            return out.toByteArray();
        } catch (Exception e) {
            throw new IllegalStateException("Could not generate PDF report", e);
        }
    }

    private void appendRow(StringBuilder sb, String metric, Object value) {
        sb.append(csv(metric)).append(',').append(value).append('\n');
    }

    private String csv(String value) {
        if (value == null) {
            return "";
        }
        if (value.contains(",") || value.contains("\"") || value.contains("\n")) {
            return "\"" + value.replace("\"", "\"\"") + "\"";
        }
        return value;
    }

    private void addHeaderRow(PdfPTable table, String... headers) {
        for (String header : headers) {
            PdfPCell cell = new PdfPCell(new Phrase(header,
                    FontFactory.getFont(FontFactory.HELVETICA_BOLD, 9)));
            cell.setBackgroundColor(Color.LIGHT_GRAY);
            table.addCell(cell);
        }
    }

    private void addRow(PdfPTable table, String... values) {
        for (String value : values) {
            table.addCell(new PdfPCell(new Phrase(value,
                    FontFactory.getFont(FontFactory.HELVETICA, 8))));
        }
    }

    private void addKeyValue(PdfPTable table, String key, Object value) {
        addRow(table, key, String.valueOf(value));
    }
}