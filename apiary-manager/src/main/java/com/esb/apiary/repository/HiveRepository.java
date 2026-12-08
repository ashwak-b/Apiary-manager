package com.esb.apiary.repository;

import java.time.LocalDate;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.esb.apiary.model.Hive;
import com.esb.apiary.model.HiveStatus;

public interface HiveRepository extends JpaRepository<Hive, Long> {

    boolean existsByCode(String code);

    // Derived query: Spring builds the SQL from the method name
    List<Hive> findByStatus(HiveStatus status);

    // Hives with no inspection on or after the given date
    @Query("SELECT h FROM Hive h WHERE NOT EXISTS " +
           "(SELECT i FROM Inspection i WHERE i.hive = h AND i.inspectionDate >= :since)")
    List<Hive> findHivesNotInspectedSince(@Param("since") LocalDate since);
}