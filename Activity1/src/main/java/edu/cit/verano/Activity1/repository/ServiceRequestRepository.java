package edu.cit.verano.Activity1.repository;

import edu.cit.verano.Activity1.model.ServiceRequest;
import edu.cit.verano.Activity1.model.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ServiceRequestRepository extends JpaRepository<ServiceRequest, Long> {
    List<ServiceRequest> findByCreatedBy(User createdBy);
    List<ServiceRequest> findByCreatedByOrderByDateCreatedDesc(User createdBy);
    Optional<ServiceRequest> findByIdAndCreatedBy(Long id, User createdBy);
}