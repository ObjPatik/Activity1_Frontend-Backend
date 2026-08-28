package edu.cit.verano.Activity1.controller;

import edu.cit.verano.Activity1.model.ServiceRequest;
import edu.cit.verano.Activity1.Service.ServiceRequestService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/requests")
@CrossOrigin(origins = "*")
public class ServiceRequestController {

    @Autowired
    private ServiceRequestService requestService;

    // 1. Create a service request for authenticated user
    @PostMapping
    public ResponseEntity<ServiceRequest> createRequest(@RequestBody ServiceRequest request) {
        ServiceRequest created = requestService.createRequest(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    // 2. View all service requests owned by authenticated user
    @GetMapping
    public ResponseEntity<List<ServiceRequest>> getMyRequests() {
        return ResponseEntity.ok(requestService.getMyRequests());
    }

    // 3. View a single service request owned by authenticated user
    @GetMapping("/{id}")
    public ResponseEntity<ServiceRequest> getRequestById(@PathVariable Long id) {
        return ResponseEntity.ok(requestService.getRequestById(id));
    }

    // 4. Update a service request owned by authenticated user
    @PutMapping("/{id}")
    public ResponseEntity<ServiceRequest> updateRequest(@PathVariable Long id, @RequestBody ServiceRequest request) {
        return ResponseEntity.ok(requestService.updateRequest(id, request));
    }

    // 5. Delete a service request owned by authenticated user
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteRequest(@PathVariable Long id) {
        requestService.deleteRequest(id);
        return ResponseEntity.ok("Service request deleted successfully.");
    }
}