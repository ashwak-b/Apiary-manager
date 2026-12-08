package com.esb.apiary.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.esb.apiary.model.Beekeeper;

public interface BeekeeperRepository extends JpaRepository<Beekeeper, Long> {
    boolean existsByEmail(String email);
}