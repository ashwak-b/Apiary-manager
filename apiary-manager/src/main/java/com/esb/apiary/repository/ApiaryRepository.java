package com.esb.apiary.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.esb.apiary.model.Apiary;

public interface ApiaryRepository extends JpaRepository<Apiary, Long> {

    @Query("SELECT DISTINCT a FROM Apiary a JOIN a.flora f WHERE f.name = :floraName")
    List<Apiary> findByFloraName(@Param("floraName") String floraName);
}