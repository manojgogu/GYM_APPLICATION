package com.gymmanagement.controller;

import com.gymmanagement.service.AiFormAnalysisService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/ai")
@RequiredArgsConstructor
public class AiFormAnalysisController {

    private final AiFormAnalysisService analysisService;

    @PostMapping(value = "/form-analysis", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public AiFormAnalysisService.FormAnalysisResponse analyze(
            @RequestParam("frames") List<MultipartFile> frames,
            @RequestParam("exerciseId") String exerciseId,
            @RequestParam("exerciseName") String exerciseName) {
        return analysisService.analyze(frames, exerciseId, exerciseName);
    }
}
