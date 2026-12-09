package com.nahidglobal.controller;

import com.nahidglobal.dto.ApiResponse;
import com.nahidglobal.service.AdminService;
import com.nahidglobal.service.ApplicationService;
import com.nahidglobal.security.CurrentUser;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/reports")
public class ReportController {
    private final AdminService adminService;
    private final ApplicationService applicationService;
    public ReportController(AdminService adminService, ApplicationService applicationService) {
        this.adminService = adminService; this.applicationService = applicationService;
    }
    @GetMapping("/dashboard")
    public ApiResponse<Map<String, Object>> dashboard() {
        if (CurrentUser.hasRole("ADMIN")) return ApiResponse.ok("Dashboard report.", adminService.report());
        ApplicationService.requireStaffRole(CurrentUser.get());
        List<Map<String, Object>> all = applicationService.searchStaff(null, null);
        long submitted = all.stream().filter(x -> "SUBMITTED".equals(String.valueOf(x.get("currentStatus")))).count();
        long approved = all.stream().filter(x -> "APPROVED".equals(String.valueOf(x.get("currentStatus")))).count();
        long inProgress = all.stream().filter(x -> List.of("UNDER_REVIEW", "PROCESSING", "EMBASSY").contains(String.valueOf(x.get("currentStatus")))).count();
        return ApiResponse.ok("Staff dashboard summary.", Map.of("accessibleApplications", all.size(), "submittedApplications", submitted,
                "applicationsInProgress", inProgress, "approvedApplications", approved));
    }
}
