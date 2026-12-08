package com.esb.apiary.repository;

import java.time.LocalDate;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.esb.apiary.model.Harvest;

public interface HarvestRepository extends JpaRepository<Harvest, Long> {

    List<Harvest> findByHarvestDateBetween(LocalDate start, LocalDate end);

    @Query("SELECT COALESCE(SUM(h.quantityKg), 0.0) FROM Harvest h WHERE h.hive.apiary.id = :apiaryId")
    Double totalHoneyByApiary(@Param("apiaryId") Long apiaryId);
}