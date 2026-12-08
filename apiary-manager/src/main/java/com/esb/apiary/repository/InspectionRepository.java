package com.esb.apiary.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.esb.apiary.model.Inspection;

public interface InspectionRepository extends JpaRepository<Inspection, Long> {

    List<Inspection> findByHiveIdOrderByInspectionDateDesc(Long hiveId);
}