package com.gymmanagement.config;

import com.gymmanagement.entity.*;
import com.gymmanagement.entity.enums.*;
import com.gymmanagement.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Random;

/**
 * Seeds realistic demo data for development. Enabled only in the "dev" profile
 * via app.seeding.enabled. Disabled in production.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class DataSeeder implements ApplicationRunner {

    private final GymRepository gymRepository;
    private final UserRepository userRepository;
    private final MemberRepository memberRepository;
    private final MembershipPlanRepository planRepository;
    private final MembershipRepository membershipRepository;
    private final PaymentRepository paymentRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.seeding.enabled:false}")
    private boolean enabled;

    @Value("${app.seeding.admin-email:admin@gym.com}")
    private String adminEmail;

    @Value("${app.seeding.admin-password:Admin@123}")
    private String adminPassword;

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        if (!enabled) {
            return;
        }
        if (userRepository.count() > 0) {
            log.info("Seed data already present. Skipping.");
            return;
        }

        Gym gym = new Gym();
        gym.setName("IronPulse Fitness");
        gym.setPhone("9876543210");
        gym.setEmail("hello@ironpulse.example");
        gym.setAddress("12 MG Road");
        gym.setCity("Pune");
        gym.setState("Maharashtra");
        gym.setPinCode("411001");
        gym.setCurrency("INR");
        gym.setDateFormat("dd/MM/yyyy");
        gym = gymRepository.save(gym);

        User admin = new User();
        admin.setGym(gym);
        admin.setName("Admin");
        admin.setEmail(adminEmail);
        admin.setPhone("9876543210");
        admin.setPasswordHash(passwordEncoder.encode(adminPassword));
        admin.setRole(Role.ADMIN);
        admin.setActive(true);
        userRepository.save(admin);

        MembershipPlan monthly = plan(gym, "Monthly", 1, DurationUnit.MONTH, 1000,
                "Perfect for trying out the gym", List.of("Full gym access", "Locker", "Cardio zone"));
        MembershipPlan quarterly = plan(gym, "Quarterly", 3, DurationUnit.MONTH, 2500,
                "3 months at a discounted rate", List.of("Full gym access", "Locker", "Cardio zone", "1 fitness assessment"));
        MembershipPlan halfYearly = plan(gym, "Half Yearly", 6, DurationUnit.MONTH, 4500,
                "6 months, best value for regulars", List.of("Full gym access", "Locker", "Cardio zone", "2 fitness assessments", "Free protein shake Saturdays"));
        MembershipPlan yearly = plan(gym, "Yearly", 1, DurationUnit.YEAR, 8000,
                "A full year of unlimited fitness", List.of("Everything included", "Personal trainer sessions", "Free diet plan", "Merchandise t-shirt"));
        List<MembershipPlan> plans = List.of(monthly, quarterly, halfYearly, yearly);

        String[][] names = {
                {"Aarav", "Sharma"}, {"Vivaan", "Patel"}, {"Aditya", "Singh"}, {"Vihaan", "Reddy"},
                {"Arjun", "Gupta"}, {"Sai", "Kumar"}, {"Ishaan", "Iyer"}, {"Kabir", "Nair"},
                {"Rohan", "Mehta"}, {"Ananya", "Joshi"}, {"Diya", "Kulkarni"}, {"Meera", "Menon"},
                {"Sara", "Kapoor"}, {"Anika", "Desai"}, {"Priya", "Chopra"}, {"Riya", "Bhat"},
                {"Aisha", "Khan"}, {"Avni", "Rao"}, {"Kiara", "Agarwal"}, {"Tanvi", "Malhotra"},
                {"Rahul", "Verma"}, {"Manish", "Pillai"}, {"Suresh", "Yadav"}, {"Karan", "Chauhan"},
                {"Nikhil", "Bose"}, {"Deepak", "Trivedi"}
        };

        LocalDate today = LocalDate.now();
        Random random = new Random(42);
        int memberId = 0;
        for (String[] name : names) {
            memberId++;
            Member member = new Member();
            member.setGym(gym);
            member.setFirstName(name[0]);
            member.setLastName(name[1]);
            member.setPhone("9" + String.format("%09d", 700000000L + memberId));
            if (memberId % 3 != 0) {
                member.setEmail(name[0].toLowerCase() + "." + name[1].toLowerCase() + "@example.com");
            }
            member.setGender(memberId % 2 == 0 ? Gender.MALE : Gender.FEMALE);
            member.setDateOfBirth(today.minusYears(18 + (memberId % 30)));
            member.setAddress((memberId * 7) + " " + "Lane " + memberId);
            member.setCity("Pune");
            member.setState("Maharashtra");
            member.setJoiningDate(today.minusDays(30 + (memberId % 200)));

            MembershipPlan plan = plans.get(memberId % plans.size());

            member.setStatus(memberId % 11 == 0 ? MemberStatus.INACTIVE : MemberStatus.ACTIVE);
            member.setMemberCode("GM" + String.format("%05d", memberId));
            memberRepository.save(member);

            if (memberId % 5 == 0) {
                LocalDate expiry = today.minusDays(5 + memberId % 10);
                assignMembership(gym, member, plan, today.minusDays(35), today.minusDays(5 + memberId % 10));
            } else if (memberId % 5 == 1) {
                LocalDate start = today.minusDays(20 + memberId % 5);
                assignMembership(gym, member, plans.get(0), start, start.plusDays(30));
            } else {
                LocalDate start = today.minusDays(10 + memberId % 120);
                assignMembership(gym, member, plan, start, start.plusDays(planDurationDays(plan)));
            }

            // extra history for some members
            if (memberId % 4 == 0) {
                MembershipPlan older = plans.get((memberId + 1) % plans.size());
                LocalDate olderStart = today.minusDays(90 + memberId % 40);
                assignMembership(gym, member, older, olderStart, olderStart.plusDays(planDurationDays(older)));
            }
        }

        log.info("Demo data seeded: {} members, {} plans, {} memberships, {} payments",
                memberRepository.count(), planRepository.count(), membershipRepository.count(), paymentRepository.count());
    }

    private MembershipPlan plan(Gym gym, String name, int duration, DurationUnit unit, int price,
                                String description, List<String> features) {
        MembershipPlan plan = new MembershipPlan();
        plan.setGym(gym);
        plan.setName(name);
        plan.setDuration(duration);
        plan.setDurationUnit(unit);
        plan.setPrice(BigDecimal.valueOf(price));
        plan.setDescription(description);
        plan.setFeatures(features);
        plan.setActive(true);
        return planRepository.save(plan);
    }

    private void assignMembership(Gym gym, Member member, MembershipPlan plan,
                                  LocalDate start, LocalDate expiry) {
        Membership membership = new Membership();
        membership.setGym(gym);
        membership.setMember(member);
        membership.setPlan(plan);
        membership.setStartDate(start);
        membership.setExpiryDate(expiry);
        membership.setAmount(plan.getPrice());
        membership.setStatus(MembershipStatus.ACTIVE);
        membershipRepository.save(membership);

        if (!start.isAfter(LocalDate.now())) {
            Payment payment = new Payment();
            payment.setGym(gym);
            payment.setMember(member);
            payment.setMembership(membership);
            payment.setAmount(plan.getPrice());
            payment.setPaymentDate(start);
            payment.setPaymentMethod(PaymentMethod.values()[new Random(plan.getId() + member.getId()).nextInt(PaymentMethod.values().length)]);
            payment.setTransactionReference("RCT-" + String.format("%06d", membership.getId()));
            payment.setNotes("Membership - " + plan.getName());
            paymentRepository.save(payment);
        }
    }

    private long planDurationDays(MembershipPlan plan) {
        return switch (plan.getDurationUnit()) {
            case DAY -> plan.getDuration();
            case WEEK -> plan.getDuration() * 7L;
            case MONTH -> plan.getDuration() * 30L;
            case YEAR -> plan.getDuration() * 365L;
        };
    }
}