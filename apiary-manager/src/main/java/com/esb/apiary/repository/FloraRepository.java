package com.esb.apiary.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.esb.apiary.model.Flora;

public interface FloraRepository extends JpaRepository<Flora, Long> {
    boolean existsByName(String name);
}