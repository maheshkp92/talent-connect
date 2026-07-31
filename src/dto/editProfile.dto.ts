import { Type } from 'class-transformer';
import {
  IsArray,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';
import { SkillLevel } from 'src/auth/schemas/user.schema';

class MentorSkillDto {
  @IsString()
  @IsNotEmpty()
  skillName!: string;

  @IsNumber()
  @Min(0)
  yearsOfExperience!: number;

  @IsEnum(SkillLevel)
  level!: SkillLevel;
}

class MenteeInterestDto {
  @IsString()
  @IsNotEmpty()
  skillName!: string;

  @IsEnum(SkillLevel)
  desiredLevel!: SkillLevel;

  @IsString()
  @IsOptional()
  learningGoal?: string;
}

export class EditProfileDto {
  @IsString()
  @IsNotEmpty()
  firstName!: string;

  @IsString()
  @IsNotEmpty()
  lastName!: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => MentorSkillDto)
  @IsOptional()
  mentorSkills?: MentorSkillDto[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => MenteeInterestDto)
  @IsOptional()
  menteeInterests?: MenteeInterestDto[];

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  industries?: string[];

  @IsString()
  @IsOptional()
  bio!: string;

  @IsString()
  @IsOptional()
  photoUrl!: string;
}
