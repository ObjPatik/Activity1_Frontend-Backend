package edu.cit.verano.Activity1.Service;

import edu.cit.verano.Activity1.model.ServiceRequest;
import edu.cit.verano.Activity1.model.User;
import edu.cit.verano.Activity1.repository.ServiceRequestRepository;
import edu.cit.verano.Activity1.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class ServiceRequestService {

    @Autowired
    private ServiceRequestRepository requestRepository;

    @Autowired
    private UserRepository userRepository;

    public User getCurrentAuthenticatedUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getName())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Unauthorized access: Please login first");
        }
        String email = authentication.getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not found"));
    }

    public ServiceRequest createRequest(ServiceRequest request) {
        User currentUser = getCurrentAuthenticatedUser();
        request.setId(null); // Ensure creation of a new entity
        request.setCreatedBy(currentUser);
        if (request.getDateCreated() == null) {
            request.setDateCreated(LocalDateTime.now());
        }
        return requestRepository.save(request);
    }

    public List<ServiceRequest> getMyRequests() {
        User currentUser = getCurrentAuthenticatedUser();
        return requestRepository.findByCreatedByOrderByDateCreatedDesc(currentUser);
    }

    public ServiceRequest getRequestById(Long id) {
        User currentUser = getCurrentAuthenticatedUser();
        ServiceRequest request = requestRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Service request not found"));

        if (!request.getCreatedBy().getId().equals(currentUser.getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access Denied: You do not own this service request");
        }

        return request;
    }

    public ServiceRequest updateRequest(Long id, ServiceRequest updatedData) {
        ServiceRequest existing = getRequestById(id);
        existing.setTitle(updatedData.getTitle());
        existing.setDescription(updatedData.getDescription());
        existing.setCategory(updatedData.getCategory());
        return requestRepository.save(existing);
    }

    public void deleteRequest(Long id) {
        ServiceRequest existing = getRequestById(id);
        requestRepository.delete(existing);
    }
}