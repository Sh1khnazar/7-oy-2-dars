import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { CreateArticleDto } from './dto/create-article.dto';
import { UpdateArticleDto } from './dto/update-article.dto';
import { Article } from './entities/article.entity';

@Injectable()
export class ArticleService {
  constructor(
    @InjectModel(Article)
    private articleModel: typeof Article,
  ) {}

  // 1. Maqola yaratish
  async create(createArticleDto: CreateArticleDto) {
    return this.articleModel.create(createArticleDto as unknown as Article);
  }

  // 2. Hammasini ko'rish
  async findAll() {
    return this.articleModel.findAll({ include: { all: true } });
  }

  // 3. Bittasini olish
  async findOne(id: number) {
    const article = await this.articleModel.findByPk(id, {
      include: { all: true },
    });
    if (!article) {
      throw new NotFoundException('Maqola topilmadi');
    }
    return article;
  }

  // 4. FAQAT O'ZIGA TEGISHLI MAQOLANI YANGILASH
  async update(id: number, userId: number, updateArticleDto: UpdateArticleDto) {
    const article = await this.findOne(id);

    // Maqola egasini tekshiramiz
    if (article.userId !== userId) {
      throw new ForbiddenException(
        'Siz faqat o‘zingiz yozgan maqolani yangilay olasiz!',
      );
    }

    return article.update(updateArticleDto);
  }

  // 5. FAQAT O'ZIGA TEGISHLI MAQOLANI O'CHIRISH
  async remove(id: number, userId: number) {
    const article = await this.findOne(id);

    if (article.userId !== userId) {
      throw new ForbiddenException(
        'Siz faqat o‘zingiz yozgan maqolani o‘chira olasiz!',
      );
    }

    await article.destroy();
    return { message: 'Maqola muvaffaqiyatli o‘chirildi' };
  }
}
