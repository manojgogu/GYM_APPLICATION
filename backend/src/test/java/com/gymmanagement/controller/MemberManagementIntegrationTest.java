package com.gymmanagement.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
class MemberManagementIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    private String token;

    @BeforeEach
    void setUp() throws Exception {
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "gymName": "Members Gym",
                                  "name": "Owner",
                                  "email": "members-owner@gym.com",
                                  "password": "Password@123"
                                }
                                """))
                .andExpect(status().isCreated());

        JsonNode login = objectMapper.readTree(mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email": "members-owner@gym.com", "password": "Password@123"}
                                """))
                .andReturn().getResponse().getContentAsString());
        token = login.at("/data/accessToken").asText();
    }

    @Test
    void fullMemberPlanMembershipPaymentFlow() throws Exception {
        LocalDate today = LocalDate.now();
        DateTimeFormatter fmt = DateTimeFormatter.ISO_LOCAL_DATE;

        String joiningDate = today.minusDays(30).format(fmt);
        String startDate = today.format(fmt);
        String expiryDate = today.plusMonths(2).format(fmt);
        String todayStr = today.format(fmt);
        String renewStart = startDate;
        String renewExpiry = today.plusMonths(2).format(fmt);

        String memberBody = """
                {
                  "firstName": "Rahul",
                  "lastName": "Verma",
                  "phone": "9876500001",
                  "email": "rahul@gym.com",
                  "gender": "MALE",
                  "joiningDate": "%s",
                  "city": "Pune"
                }
                """.formatted(joiningDate);

        long memberId = extractId(mockMvc.perform(post("/api/members")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(memberBody))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.memberCode").value("GM00001"))
                .andExpect(jsonPath("$.data.status").value("ACTIVE"))
                .andReturn().getResponse().getContentAsString());

        mockMvc.perform(get("/api/members").header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.content[0].fullName").value("Rahul Verma"));

        long planId = extractId(mockMvc.perform(post("/api/membership-plans")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Monthly",
                                  "duration": 2,
                                  "durationUnit": "MONTH",
                                  "price": 1000,
                                  "features": ["Gym access"]
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.durationLabel").value("2 months"))
                .andReturn().getResponse().getContentAsString());

        MvcResult membershipResult = mockMvc.perform(post("/api/memberships")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "memberId": %d,
                                  "planId": %d,
                                  "startDate": "%s",
                                  "payment": { "paymentMethod": "UPI" }
                                }
                                """.formatted(memberId, planId, startDate)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.expiryDate").value(expiryDate))
                .andExpect(jsonPath("$.data.status").value("ACTIVE"))
                .andReturn();

        JsonNode membership = objectMapper.readTree(
                membershipResult.getResponse().getContentAsString());
        long membershipId = membership.at("/data/id").asLong();

        mockMvc.perform(post("/api/payments")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "memberId": %d,
                                  "membershipId": %d,
                                  "amount": 2000,
                                  "paymentDate": "%s",
                                  "paymentMethod": "CASH"
                                }
                                """.formatted(memberId, membershipId, todayStr)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.amount").value(2000.0));

        mockMvc.perform(get("/api/dashboard/statistics")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalMembers").value(1))
                .andExpect(jsonPath("$.data.currentMonthRevenue").value(3000.0));

        mockMvc.perform(post("/api/memberships/{id}/renew", membershipId)
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "planId": %d,
                                  "startDate": "%s",
                                  "paymentMethod": "CARD"
                                }
                                """.formatted(planId, renewStart)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.expiryDate").value(renewExpiry));

        mockMvc.perform(get("/api/memberships/member/{memberId}", memberId)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.length()").value(2));
    }

    @Test
    void validationIsEnforced() throws Exception {
        mockMvc.perform(post("/api/members")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"firstName": "", "phone": "12345"}
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors").isArray());
    }

    private long extractId(String json) throws Exception {
        return objectMapper.readTree(json).at("/data/id").asLong();
    }
}